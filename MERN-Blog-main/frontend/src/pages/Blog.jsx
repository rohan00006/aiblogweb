import BlogCard from '@/components/BlogCard'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setBlog } from '@/redux/blogSlice'
import axios from 'axios'
import { toast } from 'sonner'

const Blog = () => {
    const dispatch = useDispatch()
    const { blog } = useSelector(store => store.blog)
    const { user } = useSelector(store => store.auth)
    const [loading, setLoading] = useState(true)
    const [filteredBlogs, setFilteredBlogs] = useState([])

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                setLoading(true)
                const res = await axios.get('/api/v1/blog/get-published-blogs', { withCredentials: true })
                if (res.data.success) {
                    dispatch(setBlog(res.data.blogs))
                } else {
                    toast.error('Failed to fetch blogs')
                }
            } catch (error) {
                console.error('Error fetching blogs:', error)
                toast.error('Error loading blogs')
            } finally {
                setLoading(false)
            }
        }

        fetchBlogs()
    }, [dispatch])

    // Filter out blogs from blocked users
    useEffect(() => {
        if (blog && user) {
            // If user is logged in and has blocked users, filter them out
            if (user.blockedUsers && user.blockedUsers.length > 0) {
                const filtered = blog.filter(blogItem => 
                    blogItem.author && !user.blockedUsers.includes(blogItem.author._id)
                );
                setFilteredBlogs(filtered);
            } else {
                // If no blocked users, show all blogs
                setFilteredBlogs(blog);
            }
        } else {
            // If no user or no blogs, just use the blog array as is
            setFilteredBlogs(blog || []);
        }
    }, [blog, user]);

    return (
        <div className='pt-16'>
            <div className='max-w-6xl mx-auto text-center flex flex-col space-y-4 items-center'>
                <h1 className='text-4xl font-bold text-center pt-10'>Our Blogs</h1>
                <hr className='w-24 text-center border-2 border-red-500 rounded-full' />
            </div>
            
            <div className='max-w-6xl mx-auto grid gap-10 grid-cols-1 md:grid-cols-3 py-10 px-4 md:px-0'>
                {loading ? (
                    <div className="col-span-3 flex justify-center items-center py-20">
                        <p className="text-lg">Loading blogs...</p>
                    </div>
                ) : filteredBlogs && filteredBlogs.length > 0 ? (
                    filteredBlogs.map((blog, index) => (
                        <BlogCard blog={blog} key={blog._id || index} />
                    ))
                ) : (
                    <div className="col-span-3 flex justify-center items-center py-20">
                        <p className="text-lg">No blogs found</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Blog
