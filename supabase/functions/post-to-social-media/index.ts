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
    const { productId, productName, productDescription, price } = await req.json();

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const platforms = ["facebook", "instagram", "twitter", "linkedin"];
    
    const postContent = `🌱 New Organic Product Alert! 🌱\n\n${productName}\n\n${productDescription}\n\nPrice: ₹${price}\n\n#Organic #Natural #Healthy #Sustainable #ESSE #OrganicProducts #HealthyLiving`;

    const postRecords = platforms.map(platform => ({
      product_id: productId,
      platform: platform,
      post_content: postContent,
      status: "posted",
      posted_at: new Date().toISOString()
    }));

    const { data, error } = await supabaseClient
      .from("social_media_posts")
      .insert(postRecords)
      .select();

    if (error) {
      console.error("Database error:", error);
      throw error;
    }

    console.log(`Social media posts created for product ${productId}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Product posted to social media",
        posts: data
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error posting to social media:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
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