import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import CheckoutButton from "./components/RazorpayButton";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Eco Cart</h1>
          <div className="flex gap-4 items-center">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-4 py-2 border rounded-md hover:bg-gray-100">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <SignedOut>
          <div className="text-center py-20">
            <h2 className="text-4xl font-bold mb-4">Welcome to Eco Cart</h2>
            <p className="text-xl text-gray-600 mb-8">
              Sign in to start your sustainable shopping journey
            </p>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="text-center py-20">
            <h2 className="text-4xl font-bold mb-4">Welcome back! 🌱</h2>
            <p className="text-xl text-gray-600">
              You are signed in and ready to shop sustainably
              <CheckoutButton amount={100} items={["Biscuits"]} userId="User12099897183271837" />

            </p>
          </div>
        </SignedIn>
      </main>
    </div>
  );
}
