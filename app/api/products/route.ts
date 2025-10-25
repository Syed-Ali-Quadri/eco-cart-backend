import connectDB from "@/db";
import { Product } from "@/models/products.model";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/products
 * Retrieves all products or filters them based on query parameters
 * 
 * Query Parameters:
 * - search: Search by product name (case-insensitive partial match)
 * - category: Filter by product category
 * - minPrice: Minimum price filter
 * - maxPrice: Maximum price filter
 * - limit: Number of products to return (default: all)
 * - sortBy: Field to sort by (price, product_name, createdAt)
 * - order: Sort order (asc or desc, default: asc)
 */
export async function GET(request: NextRequest) {
    try {
        await connectDB();

        // Parse query parameters
        const searchParams = request.nextUrl.searchParams;
        const search = searchParams.get("search");
        const category = searchParams.get("category");
        const minPrice = searchParams.get("minPrice");
        const maxPrice = searchParams.get("maxPrice");
        const limit = searchParams.get("limit");
        const sortBy = searchParams.get("sortBy") || "createdAt";
        const order = searchParams.get("order") === "desc" ? -1 : 1;

        // Build filter object
        interface PriceFilter {
            $gte?: number;
            $lte?: number;
        }

        interface ProductFilter {
            product_name?: { $regex: string; $options: string };
            category?: string;
            original_price?: PriceFilter;
        }

        const filter: ProductFilter = {};

        if (search) {
            filter.product_name = {
                $regex: search,
                $options: "i" // Case-insensitive search
            };
        }

        if (category) {
            filter.category = category;
        }

        if (minPrice || maxPrice) {
            filter.original_price = {};
            if (minPrice) {
                filter.original_price.$gte = parseFloat(minPrice);
            }
            if (maxPrice) {
                filter.original_price.$lte = parseFloat(maxPrice);
            }
        }

        // Build query
        let query = Product.find(filter);

        // Apply sorting
        const sortField = sortBy === "price" ? "original_price" : sortBy;
        query = query.sort({ [sortField]: order });

        // Apply limit if specified
        if (limit) {
            const limitNumber = parseInt(limit, 10);
            if (!isNaN(limitNumber) && limitNumber > 0) {
                query = query.limit(limitNumber);
            }
        }

        // Execute query
        const products = await query.exec();

        return NextResponse.json({
            success: true,
            count: products.length,
            data: products,
        }, { status: 200 });

    } catch (error) {
        console.error("Error fetching products:", error);
        
        return NextResponse.json({
            success: false,
            error: "Failed to fetch products",
            message: error instanceof Error ? error.message : "Unknown error occurred",
        }, { status: 500 });
    }
}