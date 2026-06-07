import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, password, fullName, phone, organizationSecret, role } = await req.json();

    console.log("Received request with:", { email, fullName, role });

    if (!organizationSecret || organizationSecret !== Deno.env.get("ESSE_ORGANIZATION_SECRET")) {
      return new Response(
        JSON.stringify({ error: "Invalid organization secret. Only ESSE organization members can create admin accounts." }),
        {
          status: 403,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    if (!email || !password || !fullName) {
      return new Response(
        JSON.stringify({ error: "Email, password, and full name are required" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    if (role && !["admin", "super_admin"].includes(role)) {
      return new Response(
        JSON.stringify({ error: "Invalid role. Must be 'admin' or 'super_admin'" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    console.log("Creating user...");
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (authError) {
      console.error("Auth error:", authError);
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error("Failed to create user");
    }

    console.log("User created:", authData.user.id);

    console.log("Waiting for profile creation...");
    await new Promise(resolve => setTimeout(resolve, 2000));

    let retries = 3;
    let profileUpdated = false;

    while (retries > 0 && !profileUpdated) {
      console.log(`Attempting to update profile (${4 - retries}/3)...`);
      
      const { data: profile, error: fetchError } = await supabaseAdmin
        .from("user_profiles")
        .select("id")
        .eq("id", authData.user.id)
        .maybeSingle();

      console.log("Profile fetch result:", { profile, fetchError });

      if (fetchError) {
        console.error("Error fetching profile:", fetchError);
        retries--;
        if (retries > 0) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        throw new Error(`Failed to fetch profile: ${fetchError.message}`);
      }

      if (!profile) {
        console.log("Profile not found, waiting...");
        retries--;
        if (retries > 0) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        throw new Error("Profile was not created by trigger");
      }

      console.log("Updating profile...");
      const { error: updateError } = await supabaseAdmin
        .from("user_profiles")
        .update({
          full_name: fullName,
          phone: phone || null,
          role: role || "admin",
          status: "active",
        })
        .eq("id", authData.user.id);

      if (updateError) {
        console.error("Profile update error:", updateError);
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
        throw new Error(updateError.message);
      }

      console.log("Profile updated successfully");
      profileUpdated = true;
    }

    console.log("Creating activity log...");
    const { error: activityError } = await supabaseAdmin
      .from("crm_activities")
      .insert({
        user_id: authData.user.id,
        activity_type: "admin_created",
        entity_type: "user",
        entity_id: authData.user.id,
        description: `Admin account created for ${email} with role ${role || "admin"}`,
        metadata: {
          email,
          role: role || "admin",
          created_at: new Date().toISOString(),
        },
      });

    if (activityError) {
      console.error("Failed to log activity:", activityError);
    }

    console.log("Admin creation successful");
    return new Response(
      JSON.stringify({
        success: true,
        message: "Admin account created successfully",
        userId: authData.user.id,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Error creating admin:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to create admin account" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});