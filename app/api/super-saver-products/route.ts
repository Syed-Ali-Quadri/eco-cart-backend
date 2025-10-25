import connectDB from "@/db";
import { SuperSaverProducts } from "@/models/supersaverproducts.model";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/super-saver-products
 * Retrieves all super saver products or filters them based on query parameters
 * 
 * Query Parameters:
 * - search: Search by product name (case-insensitive partial match)
 * - category: Filter by product category
 * - minPrice: Minimum price filter (new_price)
 * - maxPrice: Maximum price filter (new_price)
 * - minDiscount: Minimum discount percentage
 * - maxDiscount: Maximum discount percentage
 * - supercart: Filter by supercart status (true/false)
 * - maxDaysLeft: Maximum days left until expiry
 * - limit: Number of products to return (default: all)
 * - sortBy: Field to sort by (price, discount, days_left, product_name, createdAt)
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
        const minDiscount = searchParams.get("minDiscount");
        const maxDiscount = searchParams.get("maxDiscount");
        const supercart = searchParams.get("supercart");
        const maxDaysLeft = searchParams.get("maxDaysLeft");
        const limit = searchParams.get("limit");
        const sortBy = searchParams.get("sortBy") || "createdAt";
        const order = searchParams.get("order") === "desc" ? -1 : 1;

        // Build filter object
        interface PriceFilter {
            $gte?: number;
            $lte?: number;
        }

        interface DiscountFilter {
            $gte?: number;
            $lte?: number;
        }

        interface DaysLeftFilter {
            $lte?: number;
        }

        interface SuperSaverProductFilter {
            product_name?: { $regex: string; $options: string };
            category?: string;
            new_price?: PriceFilter;
            discount_percentage?: DiscountFilter;
            supercart?: boolean;
            days_left?: DaysLeftFilter;
        }

        const filter: SuperSaverProductFilter = {};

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
            filter.new_price = {};
            if (minPrice) {
                filter.new_price.$gte = parseFloat(minPrice);
            }
            if (maxPrice) {
                filter.new_price.$lte = parseFloat(maxPrice);
            }
        }

        if (minDiscount || maxDiscount) {
            filter.discount_percentage = {};
            if (minDiscount) {
                filter.discount_percentage.$gte = parseFloat(minDiscount);
            }
            if (maxDiscount) {
                filter.discount_percentage.$lte = parseFloat(maxDiscount);
            }
        }

        if (supercart !== null) {
            filter.supercart = supercart === "true";
        }

        if (maxDaysLeft) {
            filter.days_left = {
                $lte: parseInt(maxDaysLeft, 10)
            };
        }

        // Build query
        let query = SuperSaverProducts.find(filter);

        // Apply sorting
        let sortField = sortBy;
        if (sortBy === "price") {
            sortField = "new_price";
        } else if (sortBy === "discount") {
            sortField = "discount_percentage";
        }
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
        console.error("Error fetching super saver products:", error);
        
        return NextResponse.json({
            success: false,
            error: "Failed to fetch super saver products",
            message: error instanceof Error ? error.message : "Unknown error occurred",
        }, { status: 500 });
    }
}
