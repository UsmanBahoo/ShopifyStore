import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, ImageOff, Minus, Plus, Star } from "lucide-react";
import DOMPurify from "dompurify";
import { getProductById } from "../lib/api";
import { readStorage, writeStorage } from "../lib/storage";

function MetafieldContent({ value }) {
  const text = String(value ?? "");
  if (/<\/?[a-z][\s\S]*?>/i.test(text)) {
    return (
      <div
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
      />
    );
  }
  return <p className="whitespace-pre-line">{text}</p>;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [openAccordion, setOpenAccordion] = useState("");
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getProductById(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setActiveImage(0);
        const loadedOptions = Array.isArray(data?.options) ? data.options : [];
        const initialSelections = Object.fromEntries(
          loadedOptions.map((option) => [option.name, option.values?.[0] || ""])
        );
        setSelectedOptions(initialSelections);
        setSelectedImageUrl(loadedOptions[0]?.colors?.[0]?.imageUrl || "");
        setOpenAccordion("");
        setIsDescriptionExpanded(false);
      })
      .catch((err) => active && setError(err.message || "Product nahi mila"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-500">Loading...</div>;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Product nahi mila."}</p>
        <Link to="/products" className="mt-4 inline-block text-sm text-black underline">
          Back to all products
        </Link>
      </div>
    );
  }

  const media = product.media || [];
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const options = Array.isArray(product.options) ? product.options : [];
  const metafields = product.metafields && typeof product.metafields === "object"
    ? product.metafields
    : {};
  const metafieldDefinitions = Array.isArray(product.metafieldDefinitions)
    ? product.metafieldDefinitions
    : [];

  const formatValue = (value) => {
    if (Array.isArray(value)) return value.join(", ");
    if (value && typeof value === "object") return JSON.stringify(value);
    return String(value ?? "");
  };

  const descriptionText = product.description
    ? product.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    : "";
  const descriptionPreview = descriptionText.length > 260
    ? `${descriptionText.slice(0, 260).trim()}...`
    : descriptionText;
  const getMetafield = (...keys) => {
    const key = Object.keys(metafields).find((item) =>
      keys.some((candidate) => item.toLowerCase().replace(/[\s_-]/g, "") === candidate)
    );
    return key ? formatValue(metafields[key]) : "";
  };
  const unit = product.unit || getMetafield("unit", "size") || "";
  const standardFieldKeys = new Set([
    "tellmemore",
    "unit",
    "size",
    "whoitsfor",
    "audience",
    "suitablefor",
    "howtouse",
    "directions",
    "usage",
    "ingredients",
    "ingredient",
  ]);
  const tellMeMore = getMetafield("tellmemore");
  const customMetafieldSections = metafieldDefinitions.flatMap((definition) =>
    (definition.fields || [])
      .filter((field) => {
        const value = metafields[field.key];
        const normalizedKey = String(field.key || "")
          .toLowerCase()
          .replace(/[\s_-]/g, "");
        return (
          !standardFieldKeys.has(normalizedKey) &&
          value !== undefined &&
          value !== null &&
          value !== "" &&
          (!Array.isArray(value) || value.length > 0)
        );
      })
      .map((field) => ({
        id: `metafield-${definition._id}-${field.key}`,
        title: field.label,
        content: formatValue(metafields[field.key]),
      })),
  );

  const detailSections = [
    {
      id: "tell-me-more",
      title: "Tell Me More",
      content: tellMeMore || descriptionText,
    },
    {
      id: "who-its-for",
      title: "Who It's For",
      content: getMetafield("whoitsfor", "audience", "suitablefor"),
    },
    {
      id: "how-to-use",
      title: "How to Use",
      content: getMetafield("howtouse", "directions", "usage"),
    },
    {
      id: "ingredients",
      title: "Ingredients",
      content: getMetafield("ingredients", "ingredient"),
    },
    ...customMetafieldSections,
  ];

  const toggleAccordion = (id) => {
    setOpenAccordion((current) => (current === id ? "" : id));
    if (id !== "tell-me-more") setIsDescriptionExpanded(false);
  };

  const getSelectedImage = (option, value, valueIndex) => {
    const color = option.colors?.[valueIndex];
    if (color?.imageUrl) return color.imageUrl;
    const matchingVariant = variants.find((variant) => {
      const variantValues = String(variant.title || variant.option || "")
        .split(" / ")
        .map((item) => item.trim());
      return variantValues.includes(value);
    });
    return matchingVariant?.img || "";
  };

  const addToCart = () => {
    const cart = JSON.parse(readStorage("shopify-cart") || "[]");
    const selectedVariant = variants.find((variant) =>
      String(variant.title || variant.option || "")
        .split(" / ")
        .map((item) => item.trim())
        .every((value) => Object.values(selectedOptions).includes(value))
    );
    const item = {
      id: product._id || product.id,
      variantId: selectedVariant?._id || "",
      title: product.title,
      price: Number(selectedVariant?.price || product.price || 0),
      image: selectedImageUrl || media[activeImage]?.url || product.imageUrl || "",
      option: Object.values(selectedOptions).filter(Boolean).join(" / "),
      quantity: 1,
    };
    const existingItem = cart.find((cartItem) =>
      cartItem.id === item.id && cartItem.option === item.option
    );
    const updatedCart = existingItem
      ? cart.map((cartItem) =>
        cartItem.id === item.id && cartItem.option === item.option
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
      : [...cart, item];
    writeStorage("shopify-cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("shopify-cart-updated"));
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      <Link to="/products" className="mb-8 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-black">
        <ChevronLeft className="h-4 w-4" /> All products
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div>
          <div className="mb-2 aspect-square w-full overflow-hidden rounded-md bg-white">
            {selectedImageUrl || media[activeImage]?.url ? (
              <img
                src={selectedImageUrl || media[activeImage].url}
                alt={product.title}
                className="h-full w-full bg-white object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-300">
                <ImageOff className="h-10 w-10" />
              </div>
            )}
          </div>
          {media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {media.map((m, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveImage(i);
                    setSelectedImageUrl("");
                  }}
                  className={`h-17 w-17 shrink-0 overflow-hidden rounded-md border bg-white ${
                    i === activeImage ? "border-black" : "border-transparent"
                  }`}
                >
                  <img src={m.url} alt="" className="h-full w-full bg-white object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl">{product.title}</h1>
          {unit && (
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-gray-500">
              Unit: {unit}
            </p>
          )}
          <p className="mt-3 text-sm text-black">Rs.{Number(product.price || 0).toLocaleString()}.00</p>
          {product.compareAtPrice > product.price && (
            <p className="text-sm text-gray-400 line-through">
              Rs {Number(product.compareAtPrice).toLocaleString()}
            </p>
          )}

          <div className="mt-4 flex items-center gap-1 text-[#575352]">
            {[1, 2, 3, 4, 5].map((item) => (
              <Star key={item} className="h-4 w-4 fill-current" strokeWidth={1.5} />
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-black text-xs">✧</div>
            <div>
              <p className="text-xs font-semibold">Earn {Math.max(1, Math.round(Number(product.price || 0) / 25))} points with this purchase</p>
              <p className="text-[11px] text-gray-500">Join free to see all benefits</p>
            </div>
          </div>

          {options.length > 0 && (
            <div className="mt-5 space-y-5">
              {options.map((option) => {
                const values = option.values || [];
                const colors = Array.isArray(option.colors) ? option.colors : [];
                const hasColors = colors.length > 0;
                const selectedValue = selectedOptions[option.name] ?? values[0] ?? "";
                return (
                <div key={option.name}>
                  <div className="flex items-baseline gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-700">
                      {option.name}
                    </p>
                    <span className="text-xs uppercase tracking-[0.12em] text-gray-900">
                      {selectedValue}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {(hasColors ? colors : values).map((item, valueIndex) => {
                      const value = hasColors ? values[valueIndex] || `Color ${valueIndex + 1}` : item;
                      const color = hasColors ? item : null;
                      const isSelected = value === selectedValue;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={value}
                          aria-pressed={isSelected}
                          onClick={() =>
                            (() => {
                              setSelectedOptions((current) => ({
                                ...current,
                                [option.name]: value,
                              }));
                              setSelectedImageUrl(
                                getSelectedImage(option, value, valueIndex)
                              );
                            })()
                          }
                          className={hasColors
                            ? `flex h-9 w-9 items-center justify-center rounded-full transition ${
                              isSelected
                                ? "border-2 border-[#555] p-0.5"
                                : "border-2 border-transparent p-0.5"
                            }`
                            : `rounded-full px-4 py-2 text-xs transition ${
                              isSelected ? "border border-black" : "border border-gray-300"
                            }`}
                        >
                          {color ? (
                            <span
                              aria-hidden="true"
                              className="inline-block h-full w-full rounded-full border-2 border-white shadow-sm"
                              style={{
                                background: color?.from && color?.to
                                  ? `linear-gradient(135deg, ${color.from}, ${color.to})`
                                  : color?.color || "#d1d5db",
                              }}
                            />
                          ) : (
                            value
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={addToCart}
            className="mt-6 w-full rounded-full bg-black py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Add to cart · Rs.{Number(product.price || 0).toLocaleString()}.00
          </button>
          <button
            type="button"
            className="mt-2 w-full rounded-full border border-black py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-black transition-colors hover:bg-black hover:text-white"
          >
            Buy it now
          </button>

          {descriptionText && openAccordion !== "tell-me-more" && (
            <p className="mt-5 text-xs leading-5 text-gray-700">
              {descriptionPreview}
            </p>
          )}

          <div className="mt-5 border-t border-gray-200">
            {detailSections.map((section) => {
              const isOpen = openAccordion === section.id;
              const isDescriptionFallback = section.id === "tell-me-more" && !tellMeMore;
              const content = isDescriptionFallback && !isDescriptionExpanded
                ? descriptionPreview
                : section.content;
              return (
                <div key={section.id} className="border-b border-gray-200">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(section.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between py-5 text-left text-xs font-semibold"
                  >
                    <span>{section.title}</span>
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-xs leading-5 text-gray-700">
                      {content ? (
                        <MetafieldContent value={content} />
                      ) : (
                        <p>More product information will be available soon.</p>
                      )}
                      {isDescriptionFallback && descriptionText.length > 260 && (
                        <button
                          type="button"
                          onClick={() => setIsDescriptionExpanded((current) => !current)}
                          className="mt-4 border-b border-black text-[10px] font-semibold uppercase tracking-[0.14em]"
                        >
                          {isDescriptionExpanded ? "Read less" : "Read more"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
