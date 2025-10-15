
export default function HomePage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Welcome to My Easy Chores</h1>
      <p>Lightweight, family-friendly chore tracking with subscriptions.</p>
      <div className="flex gap-3">
        <a href="/dashboard" className="px-4 py-2 bg-black text-white rounded">Go to Dashboard</a>
        <a href="/api/stripe/checkout?plan=monthly" className="px-4 py-2 border rounded">Start Monthly</a>
      </div>
    </div>
  )
}
