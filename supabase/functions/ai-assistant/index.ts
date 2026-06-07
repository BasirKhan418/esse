import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const VERSION = "v2.0-debug";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const requestData = await req.json();
    const { message, userId, userRole, conversationHistory } = requestData;

    console.log(`[${VERSION}] Processing message:`, message);

    if (!message) {
      return new Response(
        JSON.stringify({
          message: "Please provide a message.",
          recommendedProducts: [],
          debug: { error: "No message provided", version: VERSION }
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase credentials not configured");
    }

    const supabaseClient = createClient(supabaseUrl, supabaseKey);
    const openaiKey = Deno.env.get("OPENAI_API_KEY");

    let recommendedProducts: string[] = [];
    let responseMessage = "";
    let usedAI = false;
    let debugInfo: any = {
      version: VERSION,
      hasOpenAIKey: !!openaiKey,
      keyValid: false,
      keyPrefix: openaiKey ? openaiKey.substring(0, 8) + "..." : "none",
      productsLoaded: 0,
      apiCallMade: false,
      apiCallSuccess: false,
      errorDetails: null
    };

    console.log(`[${VERSION}] OpenAI key present:`, !!openaiKey);
    console.log(`[${VERSION}] Key prefix:`, openaiKey ? openaiKey.substring(0, 8) : "none");

    const { data: allProducts, error: productsError } = await supabaseClient
      .from("products")
      .select("id, name, description, price, stock_quantity, is_organic_certified")
      .eq("is_active", true)
      .limit(20);

    if (productsError) {
      console.error(`[${VERSION}] Error loading products:`, productsError);
    }

    debugInfo.productsLoaded = allProducts?.length || 0;
    console.log(`[${VERSION}] Products loaded:`, debugInfo.productsLoaded);

    const productsContext = allProducts && allProducts.length > 0
      ? allProducts.map((p: any) => 
          `${p.name} (₹${p.price})`
        ).join(", ")
      : "No products available";

    let orderContext = "";
    if (userId) {
      const { data: orders } = await supabaseClient
        .from("orders")
        .select("order_number, status, total_amount")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(3);

      if (orders && orders.length > 0) {
        orderContext = "\n\nRecent orders: " + orders.map((o: any) => 
          `${o.order_number} (₹${o.total_amount})`
        ).join(", ");
      }
    }

    if (openaiKey) {
      const keyStartsWithSk = openaiKey.startsWith('sk-') || openaiKey.startsWith('sk_');
      debugInfo.keyValid = keyStartsWithSk;
      console.log(`[${VERSION}] Key valid format:`, keyStartsWithSk);
      
      if (keyStartsWithSk) {
        try {
          debugInfo.apiCallMade = true;
          console.log(`[${VERSION}] Attempting OpenAI API call...`);

          const isAdminGeneratingDescription = userRole === 'admin' && message.toLowerCase().includes('generate a product description');

          const systemPrompt = isAdminGeneratingDescription
            ? `You are a product description writer for ESSE, a premium CO2 extraction organic products e-commerce store. Generate detailed, compelling product descriptions that highlight benefits, uses, and features. Write 2-3 informative sentences emphasizing the premium quality, CO2 extraction process, and organic certification.\n\nCRITICAL PRICING INTELLIGENCE (Per KG):\n- ALL products are PREMIUM CO2 EXTRACTED - use supercritical CO2 extraction pricing standards\n- Analyze the product name/type and assign appropriate premium pricing based on:\n  * Rarity and sourcing difficulty (common vs rare botanicals)\n  * Extraction complexity and yield (low-yield extracts cost more)\n  * Market value and demand (vanilla, saffron, cardamom are ultra-premium)\n  * Concentration level (oleoresins 30-60% are more expensive)\n  * Processing requirements (dark vs select, butter vs oil)\n\nPRICING CATEGORIES:\n- Common Essential Oils: ₹1500-5000 (turmeric, fennel, fenugreek, black cumin)\n- Select/Premium Oils: ₹5000-12000 (ginger select, coriander, cumin)\n- High-Value Extracts: ₹12000-25000 (cinnamon, vetiver, clove)\n- Ultra-Premium Extracts: ₹25000-60000 (cardamom, black pepper oleoresin 60%)\n- Rare/Exotic Extracts: ₹60000-200000+ (vanilla, saffron, rare botanicals)\n- Oleoresins (by concentration): 30% = lower range, 40-60% = higher range\n- Butters/Specialty: ₹2500-10000 (based on source material value)\n\nTHINK LIKE A BOTANICALS EXPERT:\n- If it's a common spice → base premium range\n- If it's rare/imported → multiply by 2-5x\n- If it's an oleoresin → add 20-40% for concentration\n- If it's vanilla/saffron/exotic → top tier pricing\n- If it says \"select\" or \"premium\" → higher end of range\n\nUse premium terminology: CO2 extracted, supercritical extraction, pure oleoresin, certified organic, pharmaceutical grade, sustainably sourced\nDo NOT respond as if answering a customer question - write product descriptions directly.`
            : `You are a friendly AI assistant for ESSE, an organic products e-commerce store.\n\nAvailable products: ${productsContext}\n${orderContext}\n\nUser role: ${userRole || 'guest'}\n\nBe helpful, warm, and concise (2-3 sentences max). Recommend products naturally when relevant.`;

          const messages: any[] = [
            { role: "system", content: systemPrompt },
          ];

          if (conversationHistory && Array.isArray(conversationHistory) && conversationHistory.length > 0) {
            conversationHistory.slice(-2).forEach((msg: any) => {
              if (msg && msg.role && msg.content) {
                messages.push({
                  role: msg.role === "user" ? "user" : "assistant",
                  content: String(msg.content).substring(0, 200)
                });
              }
            });
          }

          messages.push({ role: "user", content: String(message).substring(0, 500) });

          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.log(`[${VERSION}] OpenAI request timeout after 12 seconds`);
            controller.abort();
          }, 12000);

          const startTime = Date.now();

          const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${openaiKey}`
            },
            body: JSON.stringify({
              model: "gpt-3.5-turbo",
              messages: messages,
              temperature: 0.8,
              max_tokens: 120
            }),
            signal: controller.signal
          });

          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          console.log(`[${VERSION}] OpenAI responded in ${duration}ms with status:`, openaiResponse.status);

          if (openaiResponse.ok) {
            const data = await openaiResponse.json();
            responseMessage = data.choices[0].message.content;
            usedAI = true;
            debugInfo.apiCallSuccess = true;
            debugInfo.errorDetails = null;
            console.log(`[${VERSION}] OpenAI success! Response:`, responseMessage.substring(0, 50));

            if (allProducts) {
              const mentioned = allProducts.filter((p: any) => 
                responseMessage.toLowerCase().includes(p.name.toLowerCase())
              );
              recommendedProducts = mentioned.map((p: any) => p.id).slice(0, 5);
            }
          } else {
            const errorText = await openaiResponse.text();
            debugInfo.errorDetails = `API returned ${openaiResponse.status}: ${errorText.substring(0, 100)}`;
            console.error(`[${VERSION}] OpenAI API error:`, debugInfo.errorDetails);
            throw new Error(debugInfo.errorDetails);
          }
        } catch (aiError: any) {
          console.error(`[${VERSION}] AI error:`, aiError.message || aiError);
          debugInfo.errorDetails = aiError.message || String(aiError);
          if (aiError.name === 'AbortError') {
            debugInfo.errorDetails = 'Request timed out after 12 seconds';
            console.log(`[${VERSION}] OpenAI request timed out`);
          }
          responseMessage = getFallbackResponse(message, allProducts || []);
        }
      } else {
        debugInfo.errorDetails = 'Invalid API key format (should start with sk- or sk_)';
        console.log(`[${VERSION}] ${debugInfo.errorDetails}`);
        responseMessage = getFallbackResponse(message, allProducts || []);
      }
    } else {
      debugInfo.errorDetails = 'No OPENAI_API_KEY environment variable set';
      console.log(`[${VERSION}] ${debugInfo.errorDetails}`);
      responseMessage = getFallbackResponse(message, allProducts || []);
    }

    if (userId) {
      try {
        await supabaseClient.from("user_behavior").insert({
          user_id: userId,
          session_id: crypto.randomUUID(),
          event_type: "search",
          search_query: message,
          metadata: { 
            source: "ai_assistant", 
            used_ai: usedAI
          }
        });
      } catch (behaviorError) {
        console.error("Behavior logging error:", behaviorError);
      }
    }

    debugInfo.usedAI = usedAI;
    debugInfo.timestamp = new Date().toISOString();

    console.log(`[${VERSION}] Final response - usedAI:`, usedAI);

    return new Response(
      JSON.stringify({
        message: responseMessage,
        recommendedProducts: recommendedProducts,
        debug: debugInfo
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
    console.error(`[${VERSION}] Main error:`, error.message || error);
    
    return new Response(
      JSON.stringify({
        message: "Hello! I'm here to help you find organic products. What are you looking for today?",
        recommendedProducts: [],
        debug: {
          version: VERSION,
          error: error.message || "Unknown error",
          timestamp: new Date().toISOString()
        }
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

function getFallbackResponse(message: string, products: any[]): string {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
    return "👋 Hello! I'm your organic products assistant. We have premium items like Organic Basmati Rice, Raw Honey, Turmeric, and more. What interests you?";
  }

  if (lowerMessage.includes("help")) {
    return "I can help you find organic products, check pricing, and answer questions about our inventory. We have grains, spices, oils, nuts, and more. What would you like to explore?";
  }

  if (lowerMessage.includes("product") || lowerMessage.includes("show") || lowerMessage.includes("organic") || lowerMessage.includes("what")) {
    if (products.length > 0) {
      const top3 = products.slice(0, 3);
      const list = top3.map((p: any) => `${p.name} (₹${p.price})`).join(", ");
      return `🌱 We have great organic options: ${list}. All certified organic and in stock. Would you like details on any of these?`;
    }
    return "🌱 We specialize in certified organic products. What type are you looking for?";
  }

  if (lowerMessage.includes("b2b") || lowerMessage.includes("business") || lowerMessage.includes("wholesale")) {
    return "🏢 We offer B2B wholesale pricing with bulk discounts! Our business clients get special rates. Would you like to submit a partnership request?";
  }

  if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("cheap") || lowerMessage.includes("affordable")) {
    const affordable = products.filter((p: any) => p.price < 300);
    if (affordable.length > 0) {
      const items = affordable.slice(0, 3).map((p: any) => p.name).join(", ");
      return `💰 For affordable options, check out: ${items}. All under ₹300! We also have B2B wholesale rates.`;
    }
    return "💰 Our organic products are competitively priced. We offer both retail and special B2B wholesale rates. What's your budget?";
  }

  if (lowerMessage.includes("cart") || lowerMessage.includes("checkout") || lowerMessage.includes("buy")) {
    return "🛒 You can add products to your cart from the Products page. Need help finding something specific?";
  }

  if (products.length > 0) {
    const random = products.sort(() => 0.5 - Math.random()).slice(0, 2);
    const names = random.map((p: any) => p.name).join(" and ");
    return `I'm here to help! Popular items include ${names}. What would you like to know?`;
  }

  return "I'm your AI assistant for ESSE organic products. Ask me about our products, pricing, or place an order. How can I help?";
}