import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { setBlog } from '@/redux/blogSlice'
import axios from 'axios'
import { Loader2 } from 'lucide-react'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

// ------------------ Main Component ------------------
const CreateBlog = () => {
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("") // store AI-generated text

  const { blog } = useSelector(store => store.blog)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const getSelectedCategory = (value) => {
    setCategory(value)
  }

  // ------------------ Generate with AI ------------------
  const handleGenerateAI = async () => {
    if (!title) {
      alert("Please enter a title first.")
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      })
      const data = await response.json()
      setDescription(data.content || "AI content not generated.")
      toast.success("AI content generated!")
    } catch (err) {
      console.error("AI Generation Error:", err)
      toast.error("Failed to generate AI content.")
    }
    setLoading(false)
  }

  // ------------------ Create Blog Handler ------------------
  const createBlogHandler = async () => {
    try {
      setLoading(true)
      const res = await axios.post(
        `/api/v1/blog/`,
        { title, category, description },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      )

      if (res.data.success) {
        dispatch(setBlog([...blog, res.data.blog]))
        navigate(`/dashboard/write-blog/${res.data.blog._id}`)
        toast.success(res.data.message)
      } else {
        toast.error("Something went wrong")
      }
    } catch (error) {
      console.log(error)
      toast.error("Error creating blog")
    } finally {
      setLoading(false)
    }
  }

  // ------------------ UI ------------------
  return (
    <div className='p-4 md:pr-20 h-screen md:ml-[320px] pt-20'>
      <Card className="md:p-10 p-4 dark:bg-gray-800">
        <h1 className='text-2xl font-bold'>Let’s create a blog</h1>
        <p className='text-sm text-gray-400'>
          Enter your blog details below or generate content with AI.
        </p>

        <div className='mt-10'>
          <div>
            <Label>Title</Label>
            <Input
              type="text"
              placeholder="Your Blog Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white dark:bg-gray-700"
            />
          </div>

          <div className='mt-4 mb-5'>
            <Label>Category</Label>
            <Select onValueChange={getSelectedCategory}>
              <SelectTrigger className="w-[180px] bg-white dark:bg-gray-700">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Category</SelectLabel>
                  <SelectItem value="Web Development">Web Development</SelectItem>
                  <SelectItem value="Digital Marketing">Digital Marketing</SelectItem>
                  <SelectItem value="Blogging">Blogging</SelectItem>
                  <SelectItem value="Photography">Photography</SelectItem>
                  <SelectItem value="Cooking">Cooking</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='flex gap-2'>
            <Button onClick={createBlogHandler} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className='mr-1 h-4 w-4 animate-spin' /> Please wait
                </>
              ) : (
                "Create"
              )}
            </Button>

            <Button
              onClick={handleGenerateAI}
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate with AI"}
            </Button>
          </div>

          {/* Display AI-generated text */}
          {description && (
            <div className="mt-5 p-3 border rounded-md bg-gray-100 dark:bg-gray-700">
              <h2 className="font-semibold mb-1">AI Generated Content:</h2>
              <p>{description}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default CreateBlog
