
import { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Comments = () => {
  const { axios } = useAppContext()

  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchComments = async () => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      const { data } = await axios.get('/api/admin/comments', {
        headers: {
          Authorization: token
        }
      })

      setComments(Array.isArray(data) ? data : data.comments || [])

    } catch (error) {
      console.log('Fetch Comments Error:', error.response?.data || error)
      toast.error(error.response?.data?.message || 'Failed to load comments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [])

  const approveComment = async (id) => {
    try {
      const token = localStorage.getItem('token')

      const { data } = await axios.post(
        '/api/admin/approve-comment',
        { id },
        { headers: { Authorization: token } }
      )

      if (data.success) {
        toast.success('Comment approved successfully')
        fetchComments()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Approval failed')
    }
  }

  const deleteComment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return

    try {
      const token = localStorage.getItem('token')

      const { data } = await axios.post(
        '/api/admin/delete-comment',
        { id },
        { headers: { Authorization: token } }
      )

      if (data.success) {
        toast.success('Comment deleted successfully')
        fetchComments()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="flex-1 min-h-screen bg-[#f4f7fb] px-5 pt-10 sm:px-10 sm:pt-12">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-lg font-semibold text-gray-700 mb-5">
          Comments ({comments.length})
        </h1>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-gray-600">

            <thead className="border-b border-gray-200">
              <tr className="text-xs text-gray-700 uppercase text-left">
                <th className="px-5 py-4 font-bold">Blog Title & Comment</th>
                <th className="px-5 py-4 font-bold">Date</th>
                <th className="px-5 py-4 font-bold text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" className="text-center py-10">
                    Loading comments...
                  </td>
                </tr>
              ) : comments.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-10">
                    No comments found
                  </td>
                </tr>
              ) : (
                comments.map((item) => (
                  <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">

                    <td className="px-5 py-5 min-w-[350px]">
                      <p className="text-gray-700 mb-4">
                        <span className="font-bold">Blog:</span>{' '}
                        {item.blog?.title || 'Blog not found'}
                      </p>

                      <p className="text-gray-600 mb-2">
                        <span className="font-bold">Name:</span> {item.name}
                      </p>

                      <p className="text-gray-600">
                        <span className="font-bold">Comment:</span>{' '}
                        {item.content || item.comment}
                      </p>

                      <p className="mt-2 text-xs">
                        Status:{' '}
                        <span className={item.isApproved ? 'text-green-600' : 'text-orange-500'}>
                          {item.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      </p>
                    </td>

                    <td className="px-5 py-5 whitespace-nowrap text-gray-500 max-sm:hidden">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString('en-IN')
                        : '-'}
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center justify-center gap-4">

                        {!item.isApproved && (
                          <button
                            onClick={() => approveComment(item._id)}
                            title="Approve"
                            className="text-green-700 hover:text-green-900"
                          >
                            ✓
                          </button>
                        )}

                        <button
                          onClick={() => deleteComment(item._id)}
                          title="Delete"
                          className="text-gray-600 hover:text-red-600"
                        >
                          🗑
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Comments
