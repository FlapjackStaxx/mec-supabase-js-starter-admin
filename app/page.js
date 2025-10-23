export default function HomePage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
          ✨ The #1 Chore Tracker for Families
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black leading-tight">
          <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
            Make Chores Fun
          </span>
          <br />
          For Your Kids
        </h1>
        
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Transform daily tasks into exciting achievements. Track progress, earn rewards, 
          and build responsibility—all in one beautiful app.
        </p>
        
        {/* Dual Login Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <a href="/login/parent" className="btn btn-primary text-lg px-8 py-4 min-w-[200px]">
            👨‍👩‍👧 Parent Login
          </a>
          <a href="/login/child" className="btn bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 text-lg px-8 py-4 min-w-[200px]">
            🎮 Kid Login
          </a>
        </div>
        
        <p className="text-sm text-slate-500">
          New here? <a href="/login/parent" className="underline hover:text-slate-700">Sign up as a parent</a>
        </p>
      </section>

      {/* Features Grid */}
      <section className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Everything You Need</h2>
          <p className="text-slate-600">Powerful features wrapped in a simple, beautiful interface</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">🎮</div>
              <h3 className="font-bold text-lg mb-2">Kid-Friendly Kiosk</h3>
              <p className="text-sm text-slate-600">
                Large buttons, fun colors, and instant rewards make completing chores exciting
              </p>
            </div>
          </div>
          
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">⭐</div>
              <h3 className="font-bold text-lg mb-2">Points & Rewards</h3>
              <p className="text-sm text-slate-600">
                Kids earn points for completing chores and redeem them for custom rewards
              </p>
            </div>
          </div>
          
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="font-bold text-lg mb-2">Parent Dashboard</h3>
              <p className="text-sm text-slate-600">
                Track progress, approve chores, and manage your household in one place
              </p>
            </div>
          </div>
          
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">🏆</div>
              <h3 className="font-bold text-lg mb-2">Achievements</h3>
              <p className="text-sm text-slate-600">
                Unlock badges and celebrate milestones as kids complete more chores
              </p>
            </div>
          </div>
          
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">🔔</div>
              <h3 className="font-bold text-lg mb-2">Smart Reminders</h3>
              <p className="text-sm text-slate-600">
                Never forget a chore with automated daily, weekly, and monthly reminders
              </p>
            </div>
          </div>
          
          <div className="card hover:shadow-xl transition-all">
            <div className="card-body text-center">
              <div className="text-6xl mb-4">👨‍👩‍👧‍👦</div>
              <h3 className="font-bold text-lg mb-2">Multi-Child Support</h3>
              <p className="text-sm text-slate-600">
                Perfect for families with multiple kids—each gets their own profile and progress
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">How It Works</h2>
          <p className="text-slate-600">Get started in minutes</p>
        </div>
        
        <div className="space-y-6">
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center font-bold text-xl">
              1
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Create Your Household</h3>
              <p className="text-slate-600">
                Sign up and add your children with fun avatars and secure PINs
              </p>
            </div>
          </div>
          
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center font-bold text-xl">
              2
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Set Up Chores</h3>
              <p className="text-slate-600">
                Build your chore library with custom tasks, point values, and frequencies
              </p>
            </div>
          </div>
          
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 text-white flex items-center justify-center font-bold text-xl">
              3
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Kids Complete & Earn</h3>
              <p className="text-slate-600">
                Children log in, complete their chores, and earn points with instant feedback
              </p>
            </div>
          </div>
          
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-yellow-500 text-white flex items-center justify-center font-bold text-xl">
              4
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Review & Reward</h3>
              <p className="text-slate-600">
                Approve completed chores, award points, and let kids redeem for rewards
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Simple Pricing</h2>
          <p className="text-slate-600">No hidden fees. Cancel anytime.</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="card border-2 border-slate-200">
            <div className="card-body">
              <div className="text-center">
                <h3 className="font-bold text-xl mb-2">Monthly</h3>
                <div className="text-4xl font-black mb-4">
                  $9<span className="text-xl text-slate-600">.99/mo</span>
                </div>
                <ul className="space-y-3 text-sm text-left mb-6">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Unlimited children
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Unlimited chores
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Points & rewards system
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Achievements & badges
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Priority support
                  </li>
                </ul>
                <a href="/api/stripe/checkout?plan=monthly" className="btn btn-outline w-full">
                  Start Monthly
                </a>
              </div>
            </div>
          </div>
          
          <div className="card border-2 border-purple-500 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-purple-500 text-white text-sm font-bold rounded-full">
              Best Value
            </div>
            <div className="card-body">
              <div className="text-center">
                <h3 className="font-bold text-xl mb-2">Yearly</h3>
                <div className="text-4xl font-black mb-1">
                  $99<span className="text-xl text-slate-600">/year</span>
                </div>
                <div className="text-sm text-green-600 font-medium mb-4">Save $20/year!</div>
                <ul className="space-y-3 text-sm text-left mb-6">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Everything in Monthly
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    2 months free
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Early access to new features
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Exclusive templates
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    VIP support
                  </li>
                </ul>
                <a href="/api/stripe/checkout?plan=yearly" className="btn btn-primary w-full">
                  Start Yearly
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="card bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 text-white">
        <div className="card-body text-center py-16">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Chore Time?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of families who've made chores fun and rewarding
          </p>
          <div className="flex gap-4 justify-center">
            <a href="/login/parent" className="btn bg-white text-purple-600 hover:bg-slate-100 text-lg px-8 py-4">
              👨‍👩‍👧 Parent Sign Up
            </a>
            <a href="/login/child" className="btn bg-white/20 hover:bg-white/30 backdrop-blur text-white border-2 border-white text-lg px-8 py-4">
              🎮 Kid Login
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}