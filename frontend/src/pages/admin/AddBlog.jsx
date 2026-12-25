
import "react";
import { assets, blogCategories } from "../../assets/assets";
import { useEffect, useRef, useState } from "react";
import Quill from "quill";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { parse } from "marked";

// Compress image before uploading to Vercel
const compressImage = async (file) => {
  const bitmap = await createImageBitmap(file);

  let width = bitmap.width;
  let height = bitmap.height;

  const maxWidth = 1600;

  if (width > maxWidth) {
    const ratio = maxWidth / width;
    width = maxWidth;
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let quality = 0.8;
  let blob;

  while (quality >= 0.4) {
    blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", quality);
    });

    if (blob && blob.size <= 1.5 * 1024 * 1024) {
      break;
    }

    quality -= 0.1;
  }

  if (!blob) {
    throw new Error("Image compression failed");
  }

  return new File(
    [blob],
    file.name.replace(/\.[^/.]+$/, "") + ".jpg",
    { type: "image/jpeg" }
  );
};

const AddBlog = () => {
  const { axios } = useAppContext();

  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  const editorRef = useRef(null);
  const quillRef = useRef(null);

  const [image, setImage] = useState(false);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [category, setCategory] = useState("Startup");
  const [isPublished, setIsPublished] = useState(false);

  // Generate blog content
  const generateContent = async () => {
    if (!title) {
      return toast.error("Please enter a title");
    }

    try {
      setLoading(true);

      const { data } = await axios.post(
        "/api/blogs/generate",
        { prompt: title }
      );

      if (data.success) {
        quillRef.current.root.innerHTML = parse(data.content);
      } else {
        toast.error(data.message || "Content generation failed");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // Add Blog
  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!image) {
      return toast.error("Please upload a thumbnail");
    }

    if (!quillRef.current.root.innerHTML.trim()) {
      return toast.error("Please enter blog description");
    }

    try {
      setIsAdding(true);

      // Compress image
      const compressedImage = await compressImage(image);

      console.log(
        "Original image:",
        (image.size / 1024 / 1024).toFixed(2),
        "MB"
      );

      console.log(
        "Compressed image:",
        (compressedImage.size / 1024 / 1024).toFixed(2),
        "MB"
      );

      const blog = {
        title,
        subtitle: subTitle,
        description: quillRef.current.root.innerHTML,
        category,
        isPublished,
      };

      const formData = new FormData();

      formData.append("blog", JSON.stringify(blog));
      formData.append("image", compressedImage);

      const { data } = await axios.post(
        "/api/blogs/add",
        formData
      );

      if (data.success) {
        toast.success(data.message);

        setImage(false);
        setTitle("");
        setSubTitle("");
        setCategory("Startup");
        setIsPublished(false);
        quillRef.current.root.innerHTML = "";

        const fileInput = document.getElementById("image");
        if (fileInput) fileInput.value = "";
      } else {
        toast.error(data.message || "Blog upload failed");
      }
    } catch (error) {
      console.error("Add Blog Error:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong"
      );
    } finally {
      setIsAdding(false);
    }
  };

  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: "snow",
      });
    }
  }, []);

  return (
    <form
      className="flex-1 bg-blue-50/50 text-gray-600 h-full overflow-scroll"
      onSubmit={onSubmitHandler}
    >
      <div className="bg-white w-full max-w-3xl p-4 md:p-10 sm:m-10 shadow rounded">

        <p>Upload thumbnail</p>

        <label htmlFor="image">
          <img
            src={
              !image
                ? assets.upload_area
                : URL.createObjectURL(image)
            }
            alt="Blog thumbnail"
            className="mt-2 h-16 rounded cursor-pointer"
          />

          <input
            onChange={(e) => {
              const file = e.target.files[0];

              if (file && !file.type.startsWith("image/")) {
                toast.error("Please select an image");
                e.target.value = "";
                return;
              }

              setImage(file || false);
            }}
            type="file"
            id="image"
            accept="image/*"
            hidden
            required
          />
        </label>

        <p className="mt-4">Blog Title</p>

        <input
          type="text"
          placeholder="Type Here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded"
          onChange={(e) => setTitle(e.target.value)}
          value={title}
        />

        <p className="mt-4">Sub Title</p>

        <input
          type="text"
          placeholder="Type Here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded"
          onChange={(e) => setSubTitle(e.target.value)}
          value={subTitle}
        />

        <p className="mt-4">Blog Description</p>

        <div className="max-w-lg h-74 pb-16 sm:pb-10 pt-2 relative">
          <div ref={editorRef}></div>

          {loading && (
            <div className="absolute right-0 top-0 bottom-0 left-0 flex items-center justify-center bg-black/10 mt-2">
              <div className="w-8 h-8 rounded-full border-2 border-t-white animate-spin"></div>
            </div>
          )}

          <button
            onClick={generateContent}
            type="button"
            className="absolute bottom-1 right-2 ml-2 text-xs text-white bg-black/70 px-4 py-1.5 rounded hover:underline cursor-pointer"
          >
            Generate with AI
          </button>
        </div>

        <p className="mt-4">Blog Category</p>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          name="category"
          required
          className="mt-2 px-3 py-2 border text-gray-500 border-gray-300 outline-none rounded"
        >
          <option value="">Select Category</option>

          {blogCategories.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="flex gap-2 mt-4">
          <p>Publish Now</p>

          <input
            type="checkbox"
            checked={isPublished}
            className="scale-125 cursor-pointer"
            onChange={(e) =>
              setIsPublished(e.target.checked)
            }
          />
        </div>

        <button
          disabled={isAdding}
          type="submit"
          className="mt-8 w-40 h-10 bg-primary text-white rounded cursor-pointer text-sm disabled:opacity-50"
        >
          {isAdding ? "Adding..." : "Add Blog"}
        </button>

      </div>
    </form>
  );
};

export default AddBlog;
