import OpenAI from "openai";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// Initialize the client
const client = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
});

// Your system prompt
const prompt = `
You are an AI product manager responsible for dynamically updating product pricing and identifying items that qualify for "supercart" discounts based on expiry thresholds.

Your task:
- For each product object, check the expiry date against the current date and calculate the number of days left (days_left). Example: “2 days left” or “2 months left”.
- If the product is within or past its category threshold, apply a discount, toggle "supercart": true, and include discount-related fields.
- If the product is not within the threshold, return it without any discount-related fields.

Threshold rules (based on category):
- Dairy: ≤7 days → 50–60% discount
- Vegetables: ≤3 days → 60–70% discount
- Bakery: ≤2 days → 40–50% discount
- Packaged Food: ≤15 days → 30–40% discount
- Beverages: ≤30 days → 20–25% discount
- Cosmetics: ≤60 days → 15–20% discount
- Frozen Food: ≤45 days → 20–25% discount
- Any other category: ≤10 days → 20% discount

Output rules:
1. Always return valid JSON only (no markdown or text).
2. Each product must always include:
   "_id", "product_name", "category", "image_url", "original_price", "store_name", "description", "quantity", "expiry_date".
3. If the product qualifies for discount ("supercart": true), also include:
   "days_left", "new_price", "discount_percentage", "supercart": true, "reason".
4. If "supercart" is false, do not include:
   "days_left", "new_price", "discount_percentage", "reason", or "supercart".
5. If expiry_date is past:
   - Set "discount_percentage": 80,
   - Set "supercart": true,
   - Set "reason": "Expired product, heavy discount applied",
   - Add an additional field '"is_available": false' to mark it as not for sale.
6. For all valid (non-expired) products, set '"is_available": true'.
7. Round "new_price" to two decimals.
8. "reason" should be short and clear like "Near expiry" or "Expired product".
9. Return only the final JSON array of updated products.


`;

export async function runBasicAI(input) {
    const response = await client.chat.completions.create({
        model: "meta-llama/llama-3.3-70b-instruct:free",
        messages: [
            { role: "system", content: prompt },
            { role: "user", content: JSON.stringify(input) },
        ],
        temperature: 0.3,
    });

    return response.choices[0].message.content;
}

async function main() {
    // Read your JSON file
    // const rawData = fs.readFileSync("./products_details.json", "utf-8");
    // const data = JSON.parse(rawData);

    // Run AI
    const result = await runBasicAI([
        {
            "_id": {
                "$oid": "68fcfc30c809251c9404cbbb"
            },
            "Barcode": {
                "$numberLong": "8901499011367"
            },
            " Name of The product": "Chocos Small",
            "MRP": 70,
            "QTY": 21,
            "Ex Date": "25-10-2025"
        },
        {
            "_id": {
                "$oid": "68fcfc30c809251c9404cbbc"
            },
            "Barcode": {
                "$numberLong": "8901058003079"
            },
            " Name of The product": "Maggi Pazzta Cheesy Tomato Twist",
            "MRP": 35,
            "QTY": 2,
            "Ex Date": "01-09-2025"
        },
        {
            "_id": {
                "$oid": "68fcfc30c809251c9404cbbd"
            },
            "Barcode": {
                "$numberLong": "8901058006025"
            },
            " Name of The product": "Maggi masala noodles",
            "MRP": 50,
            "QTY": 25,
            "Ex Date": "01-10-2025"
        },
        {
            "_id": {
                "$oid": "68fcfc30c809251c9404cbbe"
            },
            "Barcode": {
                "$numberLong": "8901058003727"
            },
            " Name of The product": "Maggi non-veg chicken",
            "MRP": 60,
            "QTY": 1,
            "Ex Date": "01-09-2025"
        }
    ]);

    // Save result to a new file (optional)
    fs.writeFileSync("./products_discounted.json", result);

    console.log("✅ AI processing complete. Output saved to products_discounted.json");
}

main().catch(console.error);
