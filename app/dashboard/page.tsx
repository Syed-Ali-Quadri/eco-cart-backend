import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
    const { userId } = await auth();

    // Redirect to sign-in if not authenticated
    if (!userId) {
        redirect("/sign-in");
    }

    const user = await currentUser();

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow p-6">
                    <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
                    <div className="space-y-2">
                        <p className="text-gray-600">
                            Welcome, <span className="font-semibold">{user?.firstName} {user?.lastName}</span>!
                        </p>
                        <p className="text-sm text-gray-500">
                            Email: {user?.emailAddresses[0]?.emailAddress}
                        </p>
                        <p className="text-sm text-gray-500">
                            User ID: {userId}
                        </p>
                    </div>

                    <div className="mt-8">
                        <h2 className="text-xl font-semibold mb-4">Your Account</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="border rounded-lg p-4">
                                <h3 className="font-medium mb-2">Profile</h3>
                                <p className="text-sm text-gray-600">Manage your account settings</p>
                            </div>
                            <div className="border rounded-lg p-4">
                                <h3 className="font-medium mb-2">Orders</h3>
                                <p className="text-sm text-gray-600">View your order history</p>
                            </div>
                            <div className="border rounded-lg p-4">
                                <h3 className="font-medium mb-2">Eco Points</h3>
                                <p className="text-sm text-gray-600">Track your sustainability impact</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
