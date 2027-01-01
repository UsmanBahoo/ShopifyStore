import React from "react";
import { useNavigate } from "react-router-dom";
import mensClothingImage from "../../../assets/collective-mens-clothing-637904796116.avif";
import womensClothingImage from "../../../assets/collective-womens-clothing-e040e2bb971b.avif";
import accessoriesImage from "../../../assets/collective-accessories-52f4740e9334.avif";
import beautyImage from "../../../assets/collective-beauty-6f6d498c2fc8.avif";
import electronicsImage from "../../../assets/collective-electronics-001257eacedb.png";

function CategoryImage({ src, alt }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 mb-3 aspect-square flex items-center justify-center overflow-hidden">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
      />
    </div>
  );
}

export default function ProductsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Header */}
      <div className="px-6 py-4">
        <div className="flex items-center gap-2 text-gray-800">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <h1 className="text-lg font-medium">Products</h1>
        </div>
      </div>

      <div className="px-6 pb-10 space-y-6 max-w-6xl mx-auto">
        {/* Add your products Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Left Content */}
            <div className="p-8 md:w-1/2 flex flex-col justify-center">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Add your products
              </h2>
              <p className="text-gray-600 mb-6">
                Start by stocking your store with products your customers will love
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate("/products/add")}
                  className="bg-gray-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                >
                  Add product
                </button>
                <button className="border border-gray-300 text-gray-800 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                  Import
                </button>
              </div>
            </div>

            {/* Right Images */}
            <div className="md:w-1/3 md:ml-auto relative bg-white min-h-70 flex items-center justify-center p-6">
              {/* Background product images */}
              <div className="absolute inset-0 flex items-end justify-center overflow-hidden">
                <img
                  src="/src/assets/green-chair-8aaed6f645ac.png"
                  alt="Product"
                  className="absolute -top-16 right-6 w-40 h-48 object-contain rounded-lg opacity-90"
                  style={{ transform: "rotate(-8deg)" }}
                />
                <img
                  src="/src/assets/cream-sweater-01dd07d7d289.webp"
                  alt="Sweater"
                  className="absolute -bottom-8 left-8 w-36 h-44 object-contain rounded-lg opacity-90"
                  style={{ transform: "rotate(6deg)" }}
                />
              </div>

              {/* Add Image Box */}
              <div
                onClick={() => navigate("/products/add")}
                className="relative z-10 w-32 h-32 border-2 border-dashed border-gray-300 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:border-gray-400 transition"
              >
                <span className="text-3xl text-gray-400 font-light">+</span>
              </div>
            </div> 
          </div>
        </div>

        {/* Find new products Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Find new products
          </h2>
          <p className="text-gray-600 mb-8">
            Add products to your store without holding inventory. Browse categories
            from Shopify Collective or explore{" "}
            <a href="#" className="text-blue-600 underline hover:text-blue-700">
              other sourcing apps
            </a>
            .
          </p>

          {/* Categories Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-8">
            {/* Men's Clothing */}
            <div className="group cursor-pointer">
              <CategoryImage src={mensClothingImage} alt="Men's Clothing" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">
                  Men's Clothing
                </span>
                <span className="text-gray-400 group-hover:text-gray-600">→</span>
              </div>
            </div>

            {/* Women's Clothing */}
            <div className="group cursor-pointer">
              <CategoryImage src={womensClothingImage} alt="Women's Clothing" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">
                  Women's Clothing
                </span>
                <span className="text-gray-400 group-hover:text-gray-600">→</span>
              </div>
            </div>

            {/* Accessories */}
            <div className="group cursor-pointer">
              <CategoryImage src={accessoriesImage} alt="Accessories" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">Accessories</span>
                <span className="text-gray-400 group-hover:text-gray-600">→</span>
              </div>
            </div>

            {/* Beauty */}
            <div className="group cursor-pointer">
              <CategoryImage src={beautyImage} alt="Beauty" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">Beauty</span>
                <span className="text-gray-400 group-hover:text-gray-600">→</span>
              </div>
            </div>

            {/* Electronics */}
            <div className="group cursor-pointer">
              <CategoryImage src={electronicsImage} alt="Electronics" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">Electronics</span>
                <span className="text-gray-400 group-hover:text-gray-600">→</span>
              </div>
            </div>
          </div>

          {/* Discover Button */}
          <button className="border border-gray-300 text-gray-800 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            Discover products to sell
          </button>
        </div>
      </div>
    </div>
  );
}