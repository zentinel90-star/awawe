import { useState } from "react";
import { supabase } from "../supabase";

export default function Signup({ onClose, onSwitchToLogin, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (existingUser) {
        setError("User with this email already exists");
        setLoading(false);
        return;
      }

      // Insert new user
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            email,
            password, // In production, hash this!
            name: `${firstName} ${lastName}`,
            role: 'user'
          }
        ])
        .select()
        .single();

      if (error) {
        setError("Failed to create account. Please try again.");
        console.error("Signup error:", error);
        setLoading(false);
        return;
      }

      // Auto login after successful signup
      onLoginSuccess({
        user: data.email,
        role: data.role,
        userId: data.id,
        name: data.name
      });
    } catch (error) {
      console.error("Signup error:", error);
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-[420px] h-[500px] md:w-[800px] md:h-[600px] lg:w-[900px] lg:h-[650px] 
              bg-white
              flex overflow-hidden shadow-2xl rounded-lg">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-white hover:text-gray-200 text-2xl font-bold"
        >
          ×
        </button>

        {/* Left side with image */}
        <div
          className="hidden md:block w-1/2"
          style={{
            backgroundImage: "url('/pic/model.png')",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
          }}
        ></div>

        {/* Right side form */}
        <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-gradient-to-tl from-orange-600 via-orange-400 to-amber-300 relative px-8">
          
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Sign Up</h2>

          <form onSubmit={handleSubmit} className="w-64 md:w-72">
            
            {/* Error message */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-xs mb-3">
                {error}
              </div>
            )}

            {/* Email */}
            <div className="bg-white rounded-lg px-4 py-3 mb-3 shadow">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent outline-none text-sm text-gray-700"
                placeholder="Email"
                disabled={loading}
              />
            </div>

            {/* First and Last Name */}
            <div className="flex gap-3 mb-3">
              <div className="flex-1 bg-white rounded-lg px-4 py-3 shadow">
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm text-gray-700"
                  placeholder="First Name"
                  disabled={loading}
                />
              </div>
              <div className="flex-1 bg-white rounded-lg px-4 py-3 shadow">
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm text-gray-700"
                  placeholder="Last Name"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div className="bg-white rounded-lg px-4 py-3 mb-3 shadow">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent outline-none text-sm text-gray-700"
                placeholder="Password (min. 6 characters)"
                disabled={loading}
              />
            </div>

            {/* Confirm Password */}
            <div className="bg-white rounded-lg px-4 py-3 mb-6 shadow">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-transparent outline-none text-sm text-gray-700"
                placeholder="Confirm Password"
                disabled={loading}
              />
            </div>

            {/* Signup button */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold py-3 rounded-lg shadow mb-6 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            {/* Divider */}
            <div className="flex items-center mb-4">
              <div className="flex-1 h-px bg-orange-600"></div>
              <span className="mx-3 text-sm text-gray-800">Or</span>
              <div className="flex-1 h-px bg-orange-600"></div>
            </div>

            {/* Bottom text */}
            <p className="text-xs text-gray-800 text-center">
              Already have an account?{" "}
              <button 
                type="button" 
                onClick={onSwitchToLogin} 
                className="underline font-semibold"
              >
                Login
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}