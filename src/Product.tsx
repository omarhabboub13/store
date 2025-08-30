import { useEffect, useState } from "react";
import zustand from "./utils/zustand";
import {
  getDocumentWithSubCollections,
  createSubDocument,
  deleteSubDocument,
  createDocument,
} from "../firestore";

const Product = ({ productData }) => {
  const user = zustand.users.username;
  const email = zustand.users.email;
  const [liked, setLiked] = useState(false);
  const [likesno, setLikesno] = useState(0);
  const [commentsno, setCommentsno] = useState(0);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const pro = await getDocumentWithSubCollections(
          "products",
          `${productData.id}`,
          ["likes", "comments"]
        );
        setCommentsno(pro.comments?.length || 0);
        setLikesno(pro.likes?.length || 0);
        setComments(pro.comments || []);
        setLiked(pro.likes.some((like) => like.email === email));
      } catch (errors) {
        console.error("Error fetching product data:", errors);
      }
    };
    fetchProductData();
  }, [liked, comment]);

  const toggleLike = async () => {
    if (liked) {
      await deleteSubDocument(
        "products",
        `${productData.id}`,
        "likes",
        `${email}`
      );
      setLiked(false);
    } else {
      await createDocument("products", productData, `${productData.id}`);
      await createSubDocument(
        "products",
        `${productData.id}`,
        "likes",
        { email },
        `${email}`
      );
      setLiked(true);
    }
  };

  const handleAddComment = async () => {
    if (!user) {
      alert("You must be logged in to comment!");
      return;
    }
    if (!comment) {
      alert("Comment cannot be empty!");
      return;
    }

    const newComment = {
      comment,
      createdAt: new Date(),
      reviewerName: email,
    };

    await createSubDocument(
      "products",
      `${productData.id}`,
      "comments",
      newComment
    );
    setComments([...comments, newComment]);
    setComment("");
    setCommentsno(commentsno + 1);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-center text-gray-800">
        {productData.title}
      </h1>
      <img
        src={productData.thumbnail}
        alt={productData.title}
        className="w-full h-64 object-cover rounded-lg mb-4"
      />
      <p className="text-gray-700 text-center">{productData.description}</p>
      <p className="text-xl font-semibold text-center text-gray-900">
        ${productData.price}{" "}
        <span className="text-red-500">
          (-{productData.discountPercentage}%)
        </span>
      </p>

      <div className="mt-4">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full p-2 border rounded-lg"
          placeholder="Add a comment..."
        ></textarea>
        <button
          onClick={handleAddComment}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Submit Comment
        </button>
        <span className="ml-2">{commentsno} comments</span>
        <button
          onClick={() => setShowComments(!showComments)}
          className="ml-2 px-3 py-1 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
        >
          {showComments ? "Hide Comments" : "Show Comments"}
        </button>
      </div>

      {showComments && (
        <ul className="mt-4 bg-gray-100 p-4 rounded-lg">
          {comments.map((review, index) => (
            <li key={index} className="border-b py-2">
              <strong>{review.reviewerName}:</strong> {review.comment}
            </li>
          ))}
        </ul>
      )}

      <div
        onClick={toggleLike}
        className="flex items-center mt-4 cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill={liked ? "red" : "none"}
          stroke={liked ? "none" : "currentColor"}
          className="w-6 h-6 mr-2"
          viewBox="0 0 24 24"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
        <span className="text-gray-700">{likesno}</span>
      </div>
    </div>
  );
};

export default Product;
