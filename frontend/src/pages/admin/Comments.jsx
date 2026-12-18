import  "react";
const Comments = () => {

  const comments = [
    {
      blog: "AI Tools That Can Instantly Boost Your Productivity in 2025",
      date: "24th July, 2024",
      name: "Michael Scott",
      comment: "This is my new comment"
    },
    {
      blog: "Is AI Replacing Jobs or Creating New Ones? A Realistic Look",
      date: "24th July, 2024",
      name: "John Doe",
      comment: "This is my new comment"
    },
    {
      blog: "Must-Have Gadgets in 2025 for a Smarter Lifestyle",
      date: "24th July, 2024",
      name: "Sam Smith",
      comment: "This is my new comment"
    }
  ]

  return (
    <div className="flex-1 min-h-screen bg-[#f4f7fb] px-5 pt-10 sm:px-10 sm:pt-12">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-lg font-semibold text-gray-700 mb-5">
          Comments
        </h1>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-x-auto">

          <table className="w-full text-sm text-gray-600">

            <thead className="border-b border-gray-200">
              <tr className="text-xs text-gray-700 uppercase text-left">

                <th className="px-5 py-4  font-bold">
                  Blog Title & Comment
                </th>

                <th className="px-5 py-4 font-bold">
                  Date
                </th>

                <th className="px-5 py-4 font-bold text-center">
                  Actions
                </th>

              </tr>
            </thead>

            <tbody>

              {comments.map((item, index) => (

                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">

                  <td className="px-5 py-5 min-w-[350px]">

                    <p className="text-gray-700 mb-4">
                      <span className="font-bold">Blog:</span> {item.blog}
                    </p>

                    <p className="text-gray-600 mb-2">
                      <span className="font-bold">Name:</span> {item.name}
                    </p>

                    <p className="text-gray-600">
                      <span className="font-bold">Comment:</span> {item.comment}
                    </p>

                  </td>

                  <td className="px-5 py-5 whitespace-nowrap text-gray-500 max-sm:hidden">
                    {item.date}
                  </td>

                  <td className="px-5 py-5">

                    <div className="flex items-center justify-center gap-4">

                      <button className="text-green-700 hover:text-green-900">
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <path d="m8 12 3 3 5-6" />
                        </svg>
                      </button>

                      <button className="text-gray-600 hover:text-red-600">
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="m19 6-1 14H6L5 6" />
                          <path d="M10 11v5M14 11v5" />
                        </svg>
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default Comments
