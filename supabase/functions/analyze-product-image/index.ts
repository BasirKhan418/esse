import "jsr:@supabase/functions-js/edge-runtime.d.ts";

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
    const formData = await req.formData();
    const imageFile = formData.get("image") as File;

    if (!imageFile) {
      return new Response(
        JSON.stringify({ success: false, error: "No image provided" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const openaiKey = Deno.env.get("OPENAI_API_KEY");

    let name = "";
    let description = "";
    let shortDescription = "";
    let tags: string[] = [];

    if (openaiKey) {
      try {
        const imageBuffer = await imageFile.arrayBuffer();
        const base64Image = btoa(
          new Uint8Array(imageBuffer).reduce(
            (data, byte) => data + String.fromCharCode(byte),
            ""
          )
        );

        const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "user",
                content: [
                  {
                    type: "text",
                    text: `Analyze this product image for an organic e-commerce store. Provide:
1. Product name (2-4 words)
2. Detailed description (50-80 words) focusing on organic benefits, quality, and uses
3. Short description (15-20 words)
4. Tags (5-7 relevant keywords)

Format your response as JSON:
{
  "name": "Product Name",
  "description": "Full description...",
  "short_description": "Brief description...",
  "tags": ["tag1", "tag2", "tag3"]
}`
                  },
                  {
                    type: "image_url",
                    image_url: {
                      url: `data:${imageFile.type};base64,${base64Image}`
                    }
                  }
                ]
              }
            ],
            max_tokens: 500,
            temperature: 0.7
          })
        });

        if (openaiResponse.ok) {
          const data = await openaiResponse.json();
          const content = data.choices[0].message.content;
          
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            name = parsed.name || "Organic Product";
            description = parsed.description || "";
            shortDescription = parsed.short_description || "";
            tags = parsed.tags || [];
          }
        } else {
          throw new Error("OpenAI API error");
        }
      } catch (aiError) {
        console.error("OpenAI error, using fallback:", aiError);
        const fallback = getFallbackAnalysis(imageFile.name);
        name = fallback.name;
        description = fallback.description;
        shortDescription = fallback.shortDescription;
        tags = fallback.tags;
      }
    } else {
      const fallback = getFallbackAnalysis(imageFile.name);
      name = fallback.name;
      description = fallback.description;
      shortDescription = fallback.shortDescription;
      tags = fallback.tags;
    }

    return new Response(
      JSON.stringify({
        success: true,
        name: name,
        description: description,
        short_description: shortDescription,
        tags: tags
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error analyzing image:", error);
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

function getFallbackAnalysis(fileName: string) {
  const organicKeywords = [
    "organic", "natural", "fresh", "green", "vegetable", "fruit",
    "herb", "spice", "grain", "seed", "nut", "oil", "honey",
    "tea", "coffee", "rice", "wheat", "pulses", "lentil", "dal"
  ];

  const lowerFileName = fileName.toLowerCase();
  const matchedKeywords = organicKeywords.filter(keyword => 
    lowerFileName.includes(keyword)
  );

  let name = "";
  let description = "";
  let shortDescription = "";
  let tags: string[] = [];

  if (matchedKeywords.length > 0) {
    const mainKeyword = matchedKeywords[0];
    name = `Premium Organic ${mainKeyword.charAt(0).toUpperCase() + mainKeyword.slice(1)}`;
    tags = [...matchedKeywords, "certified", "organic", "natural", "healthy"];
  } else {
    name = "Premium Organic Product";
    tags = ["organic", "natural", "certified", "premium", "healthy", "sustainable"];
  }

  description = `Premium quality ${name.toLowerCase()} sourced from certified organic farms. This product is 100% natural, free from chemicals and pesticides, ensuring the highest quality for your health and wellbeing. Carefully selected and processed to maintain maximum nutritional value and authentic taste. Perfect for health-conscious consumers seeking pure, organic goodness.`;

  shortDescription = `Premium quality organic ${name.toLowerCase().replace('premium organic ', '')} - 100% natural and chemical-free`;

  return {
    name,
    description,
    shortDescription,
    tags: Array.from(new Set(tags)).slice(0, 7)
  };
}