import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Product from "./Product";
import { useState } from "react";

interface category {
  slug: string;
  name: string;
  url: string;
}

function App() {
  const [pageid, setpageid] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const { data: categories, isLoading: iscatload } = useQuery<category[]>({
    queryKey: [],
    queryFn: async () => {
      const urll = await axios.get("https://dummyjson.com/products/categories");
      return urll.data;
    },
  });

  const { data: product, isLoading: isload } = useQuery({
    queryKey: ["pr", search, pageid, selectedCategory],
    queryFn: async () => {
      const url =
        search.length > 0
          ? await axios.get(`Csearch?q=${search}`)
          : selectedCategory == "ALL"
          ? await axios.get(
              `https://dummyjson.com/products?limit=30&skip=${pageid * 30}`
            )
          : await axios.get(
              `https://dummyjson.com/products/category/${selectedCategory}`
            );
      return url.data;
    },
  });

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Navbar */}
      <nav className="w-full h-16 bg-indigo-800 flex items-center justify-between px-6 shadow-lg">
        <div className="relative group">
          <button className="text-white font-semibold px-4 py-2 rounded-lg focus:outline-none">
            Categories
          </button>
          <ul className="absolute left-0 hidden bg-teal-700 text-white py-2 rounded-lg group-hover:block shadow-lg">
            <li
              className="px-4 py-2 hover:bg-teal-500 cursor-pointer"
              onClick={() => setSelectedCategory("ALL")}
            >
              ALL
            </li>
            {categories &&
              categories.map((category) => (
                <li
                  key={category.slug}
                  className={`px-4 py-2 hover:bg-teal-500 cursor-pointer ${
                    selectedCategory === category.name ? "bg-teal-600" : ""
                  }`}
                  onClick={() => setSelectedCategory(category.slug)}
                >
                  {category.name}
                </li>
              ))}
          </ul>
        </div>
        <input
          type="text"
          className="bg-white border border-gray-300 rounded-2xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
          placeholder="Search products..."
          onChange={(e) => setSearch(e.target.value)}
        />
      </nav>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-6 px-6">
        {product &&
          product?.products?.map((a: any) => (
            <Product key={a.id} productData={a}></Product>
          ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          onClick={() => setpageid((prev) => prev - 1)}
          disabled={pageid <= 0}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg disabled:bg-gray-400 hover:bg-emerald-600 transition-all"
        >
          Previous Page {pageid - 1}
        </button>
        <div className="text-xl font-semibold">Page {pageid}</div>
        <button
          disabled={pageid >= 6}
          onClick={() => setpageid((prev) => prev + 1)}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg disabled:bg-gray-400 hover:bg-emerald-600 transition-all"
        >
          Next Page {pageid + 1}
        </button>
      </div>
    </div>
  );
}

export default App;
