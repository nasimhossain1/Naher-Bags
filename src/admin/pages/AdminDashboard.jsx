
import {
  ShoppingBag,
  ShoppingCart,
  Users,
  DollarSign,
  Clock,
  PackageCheck,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'

const stats = [
  {
    title: 'Total Revenue',
    value: '৳0',
    icon: DollarSign,
    color: 'bg-green-100 text-green-700',
    note: 'Total completed sales',
  },
  {
    title: 'Total Orders',
    value: '0',
    icon: ShoppingCart,
    color: 'bg-blue-100 text-blue-700',
    note: 'All customer orders',
  },
  {
    title: 'Total Products',
    value: '0',
    icon: ShoppingBag,
    color: 'bg-purple-100 text-purple-700',
    note: 'Available products',
  },
  {
    title: 'Customers',
    value: '0',
    icon: Users,
    color: 'bg-orange-100 text-orange-700',
    note: 'Registered customers',
  },
]

function AdminDashboard() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm text-gray-500">
            Naher Bags / Admin
          </p>

          <h1 className="text-3xl font-bold text-[#171717]">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-gray-600">
            Welcome to your store management panel.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {item.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-[#171717]">
                      {item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={25} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  {item.note}
                </p>
              </div>
            )
          })}
        </div>

        {/* Overview */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#171717]">
                Sales Overview
              </h2>

              <TrendingUp className="text-green-600" />
            </div>

            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <DollarSign size={45} className="text-[#B89B72]" />

              <h3 className="mt-4 text-lg font-semibold">
                Sales Analytics
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Your sales statistics will appear here.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#171717]">
              Quick Summary
            </h2>

            <div className="mt-6 space-y-6">

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-yellow-100 p-3 text-yellow-700">
                  <Clock size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Pending Orders
                  </p>
                  <p className="font-bold">0</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-100 p-3 text-green-700">
                  <PackageCheck size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Delivered Orders
                  </p>
                  <p className="font-bold">0</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                  <ArrowUpRight size={21} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Store Status
                  </p>
                  <p className="font-bold text-green-600">
                    Active
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#171717]">
            Recent Orders
          </h2>

          <div className="py-12 text-center">
            <ShoppingCart
              size={40}
              className="mx-auto text-gray-300"
            />

            <p className="mt-4 font-medium text-gray-600">
              Order information will appear here.
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Connect your Firestore orders to see live data.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default AdminDashboard
