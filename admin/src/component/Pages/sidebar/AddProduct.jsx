import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { addProduct, updateProduct } from "../../../lib/productsStore";
import { apiRequest } from "../../../lib/api";
import SelectFileModal from "./SelectFileModal";
import ColorOptionCard from "./ColorOptionCard";
import {
  Tag,
  ChevronRight,
  Wand2,
  Bold,
  Italic,
  Underline,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2,
  PlayCircle,
  Table,
  MoreHorizontal,
  Code2,
  SlidersHorizontal,
  Users,
  Info,
  PlusCircle,
  Package,
  Pencil,
  Plus,
  Check,
  Image as ImageIcon,
  List,
  ListOrdered,
  IndentDecrease,
  IndentIncrease,
  Ban,
  X,
  Search,
  ArrowUpDown,
  LayoutGrid,
  Upload,
  Database,
  GripVertical,
  ChevronLeft,
  ChevronUp,
  Copy,
  Minus,
} from "lucide-react";

/* ---------- small helpers ---------- */

function htmlToPlainText(html) {
  if (!html) return "";
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

const ALIGN_ICONS = {
  justifyLeft: AlignLeft,
  justifyCenter: AlignCenter,
  justifyRight: AlignRight,
  justifyFull: AlignJustify,
};

const COLORS = [
  "#1a1a1a",
  "#6b6b6b",
  "#c0392b",
  "#1a6ce0",
  "#0a7d3c",
  "#e67e22",
  "#8e44ad",
  "#d97757",
];

export default function AddProduct() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingProduct = location.state?.product;
  const isEditMode = Boolean(editingProduct?.id);

  const [title, setTitle] = useState(editingProduct?.name || "");
  const [descriptionHtml, setDescriptionHtml] = useState(editingProduct?.description || "");
  const [category, setCategory] = useState(editingProduct?.category || "");
  const [price, setPrice] = useState(editingProduct?.price || "");
  const [chargeTax, setChargeTax] = useState(editingProduct?.chargeTax ?? true);
  const [additionalPricesOpen, setAdditionalPricesOpen] = useState(false);
  const [compareAt, setCompareAt] = useState(
    editingProduct?.compareAt ?? editingProduct?.compareAtPrice ?? ""
  );
  const [unitPrice, setUnitPrice] = useState(editingProduct?.unitPrice || "--");
  const [inventoryTracked, setInventoryTracked] = useState(editingProduct?.inventoryTracked ?? true);
  const [quantity, setQuantity] = useState(String(editingProduct?.quantity ?? "0"));
  const [sellOutOfStock, setSellOutOfStock] = useState(editingProduct?.sellOutOfStock ?? false);
  const [inventoryDetailsOpen, setInventoryDetailsOpen] = useState(false);
  const [sku, setSku] = useState(editingProduct?.sku || "");
  const [barcodes, setBarcodes] = useState(() => {
    if (Array.isArray(editingProduct?.barcodes)) return editingProduct.barcodes;
    return editingProduct?.barcode ? [editingProduct.barcode] : [];
  });
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [physicalProduct, setPhysicalProduct] = useState(editingProduct?.physicalProduct ?? true);
  const [weight, setWeight] = useState(String(editingProduct?.weight ?? "0.0"));
  const [weightUnit, setWeightUnit] = useState(editingProduct?.weightUnit || "kg");
  const [status, setStatus] = useState(editingProduct?.status || "Active");
  const [type, setType] = useState(editingProduct?.type || "None");
  const [vendor, setVendor] = useState(editingProduct?.vendor || "None");
  const [template, setTemplate] = useState(editingProduct?.template || "Default product");
  const [saved, setSaved] = useState(false);
  const [textStyle, setTextStyle] = useState("Paragraph");
  const [mediaFiles, setMediaFiles] = useState(
    () =>
      editingProduct?.media?.map((m, i) => ({
        id: `existing-${i}-${m.url}`,
        url: m.url,
        name: m.name || `media-${i}`,
        isVideo: Boolean(m.isVideo),
      })) || []
  ); // [{id, url, name, isVideo}]
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showSelectFileModal, setShowSelectFileModal] = useState(false);
  const [modalSelectedIds, setModalSelectedIds] = useState([]);
  const [modalSearch, setModalSearch] = useState("");
  const [modalSort, setModalSort] = useState("date-newest");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [modalView, setModalView] = useState("grid"); // 'grid' | 'list'
  const [showViewMenu, setShowViewMenu] = useState(false);

  /* ---------- Media grid selection + drag-reorder state ---------- */
  const [selectedMediaIds, setSelectedMediaIds] = useState([]);
  const [dragId, setDragId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  // which toolbar dropdown/menu is open (only one at a time)
  const [openMenu, setOpenMenu] = useState(null); // 'style' | 'align' | 'color' | 'emoji' | 'more' | 'table' | null
  const [showHtmlView, setShowHtmlView] = useState(false);
  const [htmlDraft, setHtmlDraft] = useState("");

  /* ---------- Variants state ---------- */
  const [productOptions, setProductOptions] = useState(
    () =>
      (editingProduct?.options || []).map((option, index) => ({
        id: `existing-option-${index}-${option.name}`,
        name: option.name || "",
        values: Array.isArray(option.values) ? option.values : [],
        colors: Array.isArray(option.colors) ? option.colors : [],
        editing: false,
      }))
  ); // [{id, name, values: string[], editing: bool}]
  const [showAddOptionMenu, setShowAddOptionMenu] = useState(false);
  const [optionSearchQuery, setOptionSearchQuery] = useState("");
  const [variantData, setVariantData] = useState(() => {
    const savedVariants = Array.isArray(editingProduct?.variants)
      ? editingProduct.variants
      : [];
    return savedVariants.reduce((data, variant) => {
      const values = String(variant.title || variant.option || "")
        .split(" / ")
        .map((value) => value.trim())
        .filter(Boolean);
      if (!values.length) return data;
      data[values.join("|")] = {
        ...variant,
        price: String(variant.price ?? "0.00"),
        available: variant.inventory ?? 0,
        image: variant.img || null,
        sku: variant.sku || "",
        barcodes: Array.isArray(variant.barcodes)
          ? variant.barcodes
          : variant.barcode
            ? [variant.barcode]
            : [],
        barcode: variant.barcode || "",
      };
      return data;
    }, {});
  }); // key -> {price, available}
  const [selectedVariantKey, setSelectedVariantKey] = useState(null);
  const [variantSidebarSearch, setVariantSidebarSearch] = useState("");

  /* ---------- Product metafields state ---------- */
  const [productMetafields, setProductMetafields] = useState(
    () => editingProduct?.metafields || {}
  );
  const [metafieldDefinitions, setMetafieldDefinitions] = useState([]);
  const [metafieldDefinitionsLoading, setMetafieldDefinitionsLoading] = useState(true);
  const [metafieldDefinitionsError, setMetafieldDefinitionsError] = useState("");

  const updateProductMetafield = (field, value) => {
    setProductMetafields((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    let active = true;

    apiRequest("/metafields")
      .then((definitions) => {
        if (active) {
          setMetafieldDefinitions(Array.isArray(definitions) ? definitions : []);
        }
      })
      .catch((error) => {
        if (active) {
          setMetafieldDefinitionsError(
            error.message || "Metafield definitions load nahi ho sakin."
          );
        }
      })
      .finally(() => {
        if (active) setMetafieldDefinitionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const editorRef = useRef(null);
  const contentImageInputRef = useRef(null);
  const barcodePopupRef = useRef(null);

  const isValid = title.trim().length > 0;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (barcodePopupRef.current && !barcodePopupRef.current.contains(event.target)) {
        setBarcodeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const updateBarcode = (index, value) => {
    setBarcodes((current) =>
      current.map((barcode, barcodeIndex) =>
        barcodeIndex === index ? value : barcode
      )
    );
  };

  const addBarcode = () => setBarcodes((current) => [...current, ""]);
  const removeBarcode = (index) =>
    setBarcodes((current) => current.filter((_, barcodeIndex) => barcodeIndex !== index));
  const clearBarcodes = () => setBarcodes([]);

  const handleSave = async () => {
    if (!isValid || isSaving) return;

    const payload = {
      name: title.trim(),
      status,
      category: category || "Uncategorized",
      channels: 2,
      type: type === "None" ? "" : type,
      vendor: vendor === "None" ? "My Store" : vendor,
      image: mediaFiles[0]?.url || null,
      media: mediaFiles,
      description: descriptionHtml,
      price,
      compareAt,
      unitPrice,
      chargeTax,
      inventoryTracked,
      quantity,
      sellOutOfStock,
      sku,
      barcodes,
      barcode: barcodes.find(Boolean) || "",
      physicalProduct,
      weight,
      weightUnit,
      template,
      options: productOptions
        .filter((o) => !o.editing && o.name.trim())
        .map((o) => ({
          name: o.name.trim(),
          values: o.values.filter((v) => v.trim()),
          colors: Array.isArray(o.colors) ? o.colors : [],
        })),
      variants: variantRows.map((row) => {
        const data = getVariantData(row.key);
        const variantBarcodes = (data.barcodes || []).filter(Boolean);
        return {
          title: row.values.join(" / "),
          option: row.values.join(" / "),
          price: Number(data.price) || 0,
          inventory: Number(data.available) || 0,
          img: data.image || "",
          sku: data.sku || "",
          barcode: variantBarcodes[0] || data.barcode || "",
          barcodes: variantBarcodes,
        };
      }),
      metafields: productMetafields,
    };

    setIsSaving(true);
    setSaveError("");
    try {
      if (isEditMode && editingProduct?.id) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }

      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        navigate("/products");
      }, 600);
    } catch (error) {
      setSaveError(error.message || "Product save nahi ho saka. Dobara koshish karein.");
    } finally {
      setIsSaving(false);
    }
  };

  // keep contentEditable in sync only when switching out of HTML view
  useEffect(() => {
    if (!showHtmlView && editorRef.current) {
      editorRef.current.innerHTML = descriptionHtml;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showHtmlView]);

  // Make the browser wrap new lines in <p> tags (instead of bare <div>s)
  // so typed content is always well-formed HTML.
  useEffect(() => {
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      // no-op: unsupported in some browsers, harmless to skip
    }
  }, []);

  const focusEditor = () => {
    if (editorRef.current) editorRef.current.focus();
  };

  const syncFromEditor = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;

    // If the user typed directly into the editor without any formatting,
    // the browser leaves a bare text node at the root instead of wrapping
    // it in a block element. Wrap it in a <p> so the stored value is
    // always well-formed HTML, and keep the caret in place.
    const firstChild = el.childNodes[0];
    if (firstChild && firstChild.nodeType === Node.TEXT_NODE) {
      const selection = window.getSelection();
      const hadSelection = selection && selection.rangeCount > 0;
      const savedRange = hadSelection ? selection.getRangeAt(0).cloneRange() : null;

      const p = document.createElement("p");
      while (el.firstChild) {
        p.appendChild(el.firstChild);
      }
      el.appendChild(p);

      if (savedRange && el.contains(savedRange.startContainer) === false) {
        // The original text node moved into <p>; place the caret at the end.
        const range = document.createRange();
        range.selectNodeContents(p);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }

    setDescriptionHtml(el.innerHTML);
  }, []);

  const exec = (command, value = null) => {
    focusEditor();
    document.execCommand(command, false, value);
    syncFromEditor();
    setOpenMenu(null);
  };

  const insertHtmlAtCursor = (html) => {
    focusEditor();
    document.execCommand("insertHTML", false, html);
    syncFromEditor();
    setOpenMenu(null);
  };

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const applyTextStyle = (style) => {
    setTextStyle(style);
    const map = {
      Paragraph: "P",
      "Heading 1": "H1",
      "Heading 2": "H2",
      "Heading 3": "H3",
      "Heading 4": "H4",
      "Heading 5": "H5",
      "Heading 6": "H6",
      Blockquote: "BLOCKQUOTE",
    };
    exec("formatBlock", map[style] || "P");
  };

  const handleLink = () => {
    const url = window.prompt("Enter a URL");
    if (!url) {
      setOpenMenu(null);
      return;
    }
    focusEditor();
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      insertHtmlAtCursor(
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
      );
    } else {
      exec("createLink", url);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Trailing empty paragraph gives the cursor somewhere typable right
      // after the image, instead of getting stuck inside/after the <img>.
      insertHtmlAtCursor(
        `<img src="${reader.result}" alt="${file.name}" style="max-width:100%;border-radius:8px;margin:8px 0;" /><p><br/></p>`
      );
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleVideo = () => {
    const url = window.prompt("Paste a YouTube/Vimeo link or video URL");
    if (!url) {
      setOpenMenu(null);
      return;
    }
    let embed = "";
    const ytMatch = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/
    );
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (ytMatch) {
      embed = `<div style="position:relative;padding-top:56.25%;margin:8px 0;"><iframe src="https://www.youtube.com/embed/${ytMatch[1]}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;border-radius:8px;" allowfullscreen></iframe></div>`;
    } else if (vimeoMatch) {
      embed = `<div style="position:relative;padding-top:56.25%;margin:8px 0;"><iframe src="https://player.vimeo.com/video/${vimeoMatch[1]}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;border-radius:8px;" allowfullscreen></iframe></div>`;
    } else {
      embed = `<video src="${url}" controls style="max-width:100%;border-radius:8px;margin:8px 0;"></video>`;
    }
    insertHtmlAtCursor(embed);
  };

  const handleInsertTable = (rows, cols) => {
    let html = '<table style="border-collapse:collapse;width:100%;margin:8px 0;">';
    for (let r = 0; r < rows; r++) {
      html += "<tr>";
      for (let c = 0; c < cols; c++) {
        html += `<td style="border:1px solid #c9c9c9;padding:6px 8px;min-width:60px;">&nbsp;</td>`;
      }
      html += "</tr>";
    }
    html += "</table><p><br/></p>";
    insertHtmlAtCursor(html);
  };

  const openHtmlView = () => {
    setHtmlDraft(descriptionHtml);
    setShowHtmlView(true);
    setOpenMenu(null);
  };

  const applyHtmlDraft = () => {
    setDescriptionHtml(htmlDraft);
    setShowHtmlView(false);
  };

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setMediaFiles((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            url: reader.result,
            name: file.name,
            isVideo: file.type.startsWith("video/"),
            createdAt: Date.now(),
            size: file.size,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeMedia = (id) => {
    setMediaFiles((prev) => prev.filter((m) => m.id !== id));
    setSelectedMediaIds((prev) => prev.filter((x) => x !== id));
  };

  /* ---------- Media grid: select + reorder ---------- */

  const toggleMediaSelect = (id) => {
    setSelectedMediaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllMedia = () => {
    setSelectedMediaIds((prev) =>
      prev.length === mediaFiles.length ? [] : mediaFiles.map((m) => m.id)
    );
  };

  const removeSelectedMedia = () => {
    setMediaFiles((prev) => prev.filter((m) => !selectedMediaIds.includes(m.id)));
    setSelectedMediaIds([]);
  };

  const moveMedia = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    setMediaFiles((prev) => {
      const from = prev.findIndex((m) => m.id === fromId);
      const to = prev.findIndex((m) => m.id === toId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const openMediaModal = () => {
    setModalSelectedIds(mediaFiles.map((m) => m.id));
    setModalSearch("");
    setShowSortMenu(false);
    setShowViewMenu(false);
    setShowMediaModal(true);
  };

  const toggleModalSelect = (id) => {
    setModalSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleModalUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const newItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          url: reader.result,
          name: file.name,
          isVideo: file.type.startsWith("video/"),
          createdAt: Date.now(),
          size: file.size,
        };
        setMediaFiles((prev) => [...prev, newItem]);
        setModalSelectedIds((prev) => [...prev, newItem.id]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const confirmMediaSelection = () => {
    setMediaFiles((prev) => prev.filter((m) => modalSelectedIds.includes(m.id)));
    setSelectedMediaIds((prev) => prev.filter((id) => modalSelectedIds.includes(id)));
    setShowMediaModal(false);
  };

  const filteredModalMedia = mediaFiles
    .filter((m) => m.name.toLowerCase().includes(modalSearch.toLowerCase()))
    .sort((a, b) => {
      switch (modalSort) {
        case "date-oldest":
          return a.createdAt - b.createdAt;
        case "name-az":
          return a.name.localeCompare(b.name);
        case "name-za":
          return b.name.localeCompare(a.name);
        case "size-smallest":
          return a.size - b.size;
        case "size-largest":
          return b.size - a.size;
        case "date-newest":
        default:
          return b.createdAt - a.createdAt;
      }
    });

  /* ---------- Variants handlers ---------- */

  const createCustomOption = () => {
    const id = `opt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setProductOptions((prev) => [...prev, { id, name: "", values: [""], editing: true }]);
    setShowAddOptionMenu(false);
    setOptionSearchQuery("");
  };

  const updateOptionName = (id, name) => {
    setProductOptions((prev) => prev.map((o) => (o.id === id ? { ...o, name } : o)));
  };

  const syncColorOptionCards = (cards) => {
    setProductOptions((prev) => {
      const cardNames = new Set(cards.map((card) => card.name.trim()));
      const editedOptions = prev.filter(
        (option) => option.editing && !cardNames.has(option.name.trim())
      );
      const syncedOptions = cards
        .filter((card) => card.name.trim())
        .map((card, index) => {
          const existing = prev.find(
            (option) => !option.editing && option.name.trim() === card.name.trim()
          );
          return {
            id: existing?.id || `color-option-${card.id || index}`,
            name: card.name.trim(),
            values: card.values.map((value) => value.label.trim()).filter(Boolean),
            colors: card.values
              .filter((value) => value.label.trim())
              .map(({ from, to, color, imageUrl }) => ({ from, to, color, imageUrl })),
            editing: false,
          };
        });
      return [...editedOptions, ...syncedOptions];
    });
  };

  // Typing into the last (empty) value box automatically opens a new
  // empty box below it, so the user can keep adding values.
  const updateOptionValue = (id, index, value) => {
    setProductOptions((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const values = [...o.values];
        values[index] = value;
        if (index === values.length - 1 && value.trim() !== "") {
          values.push("");
        }
        return { ...o, values };
      })
    );
  };

  const removeOptionValue = (id, index) => {
    setProductOptions((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const values = o.values.filter((_, i) => i !== index);
        return { ...o, values: values.length ? values : [""] };
      })
    );
  };

  const deleteOption = (id) => {
    setProductOptions((prev) => prev.filter((o) => o.id !== id));
  };

  const editOption = (id) => {
    setProductOptions((prev) => prev.map((o) => (o.id === id ? { ...o, editing: true } : o)));
  };

  const finishOption = (id) => {
    setProductOptions((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, editing: false, values: o.values.filter((v) => v.trim() !== "") }
          : o
      )
    );
  };

  const DEFAULT_VARIANT_DATA = {
    price: "0.00",
    available: 0,
    image: null,
    chargeTax: true,
    compareAt: "",
    unitPrice: "",
    costPerItem: "",
    additionalPricesOpen: false,
    inventoryTracked: false,
    sku: "",
    barcodes: [],
    barcode: "",
    inventoryDetailsOpen: false,
    barcodeOpen: false,
    sellOutOfStock: false,
    physicalProduct: true,
    weight: "0.0",
    weightUnit: "kg",
    metafields: { ageGroup: "", condition: "", gender: "", mpn: "" },
  };

  const getVariantData = (key) => ({
    ...DEFAULT_VARIANT_DATA,
    price: price || DEFAULT_VARIANT_DATA.price,
    ...(variantData[key] || {}),
    metafields: {
      ...DEFAULT_VARIANT_DATA.metafields,
      ...((variantData[key] || {}).metafields || {}),
    },
  });

  const updateVariantField = (key, field, value) => {
    setVariantData((prev) => ({
      ...prev,
      [key]: { ...DEFAULT_VARIANT_DATA, ...(prev[key] || {}), [field]: value },
    }));
  };

  const updateVariantMetafield = (key, field, value) => {
    setVariantData((prev) => {
      const current = { ...DEFAULT_VARIANT_DATA, ...(prev[key] || {}) };
      return {
        ...prev,
        [key]: {
          ...current,
          metafields: { ...DEFAULT_VARIANT_DATA.metafields, ...current.metafields, [field]: value },
        },
      };
    });
  };

  const updateVariantOptionColor = (optionName, value, color) => {
    setProductOptions((prev) =>
      prev.map((option) => {
        if (option.name.trim() !== optionName.trim()) return option;
        const valueIndex = option.values.findIndex((optionValue) => optionValue === value);
        if (valueIndex === -1) return option;
        const colors = Array.isArray(option.colors) ? [...option.colors] : [];
        colors[valueIndex] = { ...(colors[valueIndex] || {}), color };
        return { ...option, colors };
      })
    );
  };

  const handleVariantImageUpload = (key, e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateVariantField(key, "image", reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const finalizedOptions = productOptions.filter(
    (o) => !o.editing && o.name.trim() && o.values.some((v) => v.trim())
  );

  const variantRows = (() => {
    if (finalizedOptions.length === 0) return [];
    const valueLists = finalizedOptions.map((o) => o.values.map((v) => v.trim()).filter(Boolean));
    const combos = valueLists.reduce(
      (acc, list) => acc.flatMap((combo) => list.map((v) => [...combo, v])),
      [[]]
    );
    return combos.map((combo) => ({ key: combo.join("|"), values: combo }));
  })();

  const totalAvailable = variantRows.reduce(
    (sum, row) => sum + (Number(variantData[row.key]?.available) || 0),
    0
  );

  const activeVariantIndex = selectedVariantKey
    ? variantRows.findIndex((r) => r.key === selectedVariantKey)
    : -1;

  if (selectedVariantKey && activeVariantIndex !== -1) {
    const optionName = finalizedOptions[0]?.name || "Option";
    const optionValueIndex = finalizedOptions[0]?.values?.findIndex(
      (value) => value === variantRows[activeVariantIndex].values[0]
    );
    const savedOptionColor =
      optionValueIndex >= 0
        ? finalizedOptions[0]?.colors?.[optionValueIndex]?.color || ""
        : "";
    return (
      <VariantDetailPage
        productTitle={title || "Untitled product"}
        productImage={mediaFiles[0]?.url || null}
        status={status}
        variantRows={variantRows}
        activeIndex={activeVariantIndex}
        optionName={optionName}
        savedOptionColor={savedOptionColor}
        optionColors={finalizedOptions[0]?.colors || []}
        sidebarSearch={variantSidebarSearch}
        onSidebarSearch={setVariantSidebarSearch}
        getVariantData={getVariantData}
        onSelectVariant={setSelectedVariantKey}
        onBack={() => setSelectedVariantKey(null)}
        onUpdateField={updateVariantField}
        onUpdateMetafield={updateVariantMetafield}
        onImageUpload={handleVariantImageUpload}
        onUpdateOptionColor={updateVariantOptionColor}
        onSave={handleSave}
        isSaving={isSaving}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f1f1f1] text-[#1a1a1a] text-sm">
      <div className="mx-auto max-w-[1600px] px-8 py-6">
        {/* Breadcrumb / Title */}
        <div className="mb-5 flex items-center gap-2 text-[15px] font-semibold text-[#1a1a1a]">
          <Tag className="h-4 w-4 text-[#1a1a1a]" strokeWidth={2} />
          <ChevronRight className="h-3.5 w-3.5 text-[#8a8a8a]" />
          <span>Add product</span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-5">
            {/* Title / Description / Media / Category card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              {/* Title */}
              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short sleeve t-shirt"
                className="mb-5 w-full rounded-lg border border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
              />

              {/* Description */}
              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Description
              </label>
              <div className="w-full overflow-visible rounded-lg border border-[#c9c9c9] focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
                <div className="relative flex flex-wrap items-center gap-4 border-b border-[#e3e3e3] bg-white px-3 py-2.5 text-[#a4a4a4]">
                  <button
                    type="button"
                    title="AI writing assistant"
                    onClick={() =>
                      insertHtmlAtCursor(
                        "<p>Write a short, compelling product description here.</p>"
                      )
                    }
                    className="text-[#a4a4a4] hover:text-[#1a1a1a]"
                  >
                    <Wand2 className="h-4 w-4 cursor-pointer" />
                  </button>

                  {/* Text style dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => toggleMenu("style")}
                      className={`flex items-center gap-1 rounded-md px-2 py-1 ${
                        openMenu === "style"
                          ? "bg-[#eaeaea] text-[#1a1a1a]"
                          : "text-[#5c5c5c] hover:text-[#1a1a1a]"
                      }`}
                    >
                      <span>{textStyle}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#a4a4a4]" />
                    </button>
                    {openMenu === "style" && (
                      <Dropdown onClose={() => setOpenMenu(null)} className="w-52 py-1.5">
                        {[
                          { label: "Paragraph", className: "text-[15px] text-[#1a1a1a]" },
                          { label: "Heading 1", className: "text-[28px] font-bold leading-tight text-[#1a1a1a]" },
                          { label: "Heading 2", className: "text-2xl font-bold leading-tight text-[#1a1a1a]" },
                          { label: "Heading 3", className: "text-xl font-bold leading-tight text-[#1a1a1a]" },
                          { label: "Heading 4", className: "text-lg font-bold leading-tight text-[#1a1a1a]" },
                          { label: "Heading 5", className: "text-base font-bold leading-tight text-[#1a1a1a]" },
                          { label: "Heading 6", className: "text-sm font-bold leading-tight text-[#1a1a1a]" },
                        ].map(({ label, className }) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => applyTextStyle(label)}
                            className={`block w-full px-4 py-2 text-left hover:bg-[#f6f6f6] ${className}`}
                          >
                            {label}
                          </button>
                        ))}
                        <div className="my-1 border-t border-[#e3e3e3]" />
                        <button
                          type="button"
                          onClick={() => applyTextStyle("Blockquote")}
                          className="flex w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-[#f6f6f6]"
                        >
                          <span className="h-4 w-0.5 shrink-0 bg-[#c9c9c9]" />
                          <span className="text-[15px] text-[#1a1a1a]">Blockquote</span>
                        </button>
                      </Dropdown>
                    )}
                  </div>

                  {/* Bold / Italic / Underline */}
                  <div className="flex items-center gap-3 border-l border-[#e3e3e3] pl-4">
                    <button type="button" title="Bold" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")}>
                      <Bold className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>
                    <button type="button" title="Italic" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")}>
                      <Italic className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>
                    <button type="button" title="Underline" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("underline")}>
                      <Underline className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>

                    {/* Text color */}
                    <div className="relative">
                      <button
                        type="button"
                        title="Text color"
                        onClick={() => toggleMenu("color")}
                        className="flex items-center gap-0.5 text-[#5c5c5c] hover:text-[#1a1a1a]"
                      >
                        <span className="font-semibold">A</span>
                        <ChevronDown className="h-3 w-3 text-[#a4a4a4]" />
                      </button>
                      {openMenu === "color" && (
                        <Dropdown onClose={() => setOpenMenu(null)} className="w-40 p-2">
                          <div className="grid grid-cols-4 gap-2">
                            {COLORS.map((c) => (
                              <button
                                key={c}
                                type="button"
                                title={c}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => exec("foreColor", c)}
                                className="h-6 w-6 rounded-full border border-[#e3e3e3]"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </Dropdown>
                      )}
                    </div>
                  </div>

                  {/* Alignment */}
                  <div className="relative flex items-center gap-1 border-l border-[#e3e3e3] pl-4">
                    <button type="button" onClick={() => toggleMenu("align")} className="flex items-center gap-0.5 text-[#5c5c5c] hover:text-[#1a1a1a]">
                      <AlignLeft className="h-4 w-4 cursor-pointer" />
                      <ChevronDown className="h-3.5 w-3.5 text-[#a4a4a4]" />
                    </button>
                    {openMenu === "align" && (
                      <Dropdown onClose={() => setOpenMenu(null)} className="w-32">
                        {[
                          ["Left", "justifyLeft"],
                          ["Center", "justifyCenter"],
                          ["Right", "justifyRight"],
                          ["Justify", "justifyFull"],
                        ].map(([label, cmd]) => {
                          const Icon = ALIGN_ICONS[cmd];
                          return (
                            <button
                              key={cmd}
                              type="button"
                              onClick={() => exec(cmd)}
                              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[#4a4a4a] hover:bg-[#f6f6f6] hover:text-[#1a1a1a]"
                            >
                              <Icon className="h-4 w-4" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </Dropdown>
                    )}
                  </div>

                  {/* Link / emoji / video / table / more */}
                  <div className="flex items-center gap-3 border-l border-[#e3e3e3] pl-4">
                    <button type="button" title="Insert link" onClick={handleLink}>
                      <Link2 className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>

                    {/* Image */}
                    <input
                      ref={contentImageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    <button
                      type="button"
                      title="Insert image"
                      onClick={() => contentImageInputRef.current?.click()}
                    >
                      <ImageIcon className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>

                    <button type="button" title="Insert video" onClick={handleVideo}>
                      <PlayCircle className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                    </button>

                    <div className="relative flex items-center gap-0.5 text-[#5c5c5c] hover:text-[#1a1a1a]">
                      <button type="button" title="Insert table" onClick={() => toggleMenu("table")}>
                        <Table className="h-4 w-4 cursor-pointer" />
                      </button>
                      <ChevronDown className="h-3 w-3 text-[#a4a4a4]" />
                      {openMenu === "table" && (
                        <Dropdown onClose={() => setOpenMenu(null)} className="w-56 py-1.5">
                          <button
                            type="button"
                            onClick={() => handleInsertTable(3, 3)}
                            className="block w-full px-4 py-2 text-left text-[#1a1a1a] hover:bg-[#f6f6f6]"
                          >
                            Insert table
                          </button>
                          <div className="my-1 border-t border-[#e3e3e3]" />
                          {[
                            "Insert row above",
                            "Insert row below",
                            "Insert column before",
                            "Insert column after",
                          ].map((label) => (
                            <button
                              key={label}
                              type="button"
                              disabled
                              className="block w-full cursor-not-allowed px-4 py-2 text-left text-[#b5b5b5]"
                            >
                              {label}
                            </button>
                          ))}
                          <div className="my-1 border-t border-[#e3e3e3]" />
                          {["Delete row", "Delete column", "Delete table"].map((label) => (
                            <button
                              key={label}
                              type="button"
                              disabled
                              className="block w-full cursor-not-allowed px-4 py-2 text-left text-[#b5b5b5]"
                            >
                              {label}
                            </button>
                          ))}
                        </Dropdown>
                      )}
                    </div>

                    {/* More: list / indent / clear-formatting flyout */}
                    <div className="relative">
                      <button
                        type="button"
                        title="More"
                        onClick={() => toggleMenu("more")}
                        className={`flex h-6 w-6 items-center justify-center rounded ${
                          openMenu === "more" ? "bg-[#eaeaea]" : ""
                        }`}
                      >
                        <MoreHorizontal
                          className={`h-4 w-4 cursor-pointer ${
                            openMenu === "more" ? "text-[#1a1a1a]" : "text-[#5c5c5c] hover:text-[#1a1a1a]"
                          }`}
                        />
                      </button>
                      {openMenu === "more" && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                          <div className="absolute right-0 top-full z-20 mt-2 flex items-center gap-3 rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 shadow-lg">
                            <button
                              type="button"
                              title="Bulleted list"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => exec("insertUnorderedList")}
                            >
                              <List className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                            </button>
                            <button
                              type="button"
                              title="Numbered list"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => exec("insertOrderedList")}
                            >
                              <ListOrdered className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                            </button>
                            <button
                              type="button"
                              title="Decrease indent"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => exec("outdent")}
                            >
                              <IndentDecrease className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                            </button>
                            <button
                              type="button"
                              title="Increase indent"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => exec("indent")}
                            >
                              <IndentIncrease className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                            </button>
                            <span className="h-4 w-px bg-[#e3e3e3]" />
                            <button
                              type="button"
                              title="Clear formatting"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => exec("removeFormat")}
                            >
                              <Ban className="h-4 w-4 cursor-pointer text-[#5c5c5c] hover:text-[#1a1a1a]" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="ml-auto flex items-center border-l border-[#e3e3e3] pl-4">
                    <button
                      type="button"
                      title="View HTML source"
                      onClick={openHtmlView}
                      className={`flex h-6 w-6 items-center justify-center rounded ${
                        showHtmlView ? "bg-[#eaeaea]" : "hover:bg-[#f2f2f2]"
                      }`}
                    >
                      <Code2
                        className={`h-4 w-4 cursor-pointer ${
                          showHtmlView ? "text-[#1a1a1a]" : "text-[#5c5c5c] hover:text-[#1a1a1a]"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {showHtmlView ? (
                  <div className="flex flex-col">
                    <textarea
                      value={htmlDraft}
                      onChange={(e) => setHtmlDraft(e.target.value)}
                      className="h-32 w-full resize-none bg-[#fafafa] p-3 font-mono text-[13px] text-[#1a1a1a] focus:outline-none"
                      spellCheck={false}
                    />
                    <div className="flex justify-end gap-2 border-t border-[#e3e3e3] px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setShowHtmlView(false)}
                        className="rounded-lg border border-[#c9c9c9] bg-white px-3 py-1 text-[#4a4a4a] hover:bg-[#f6f6f6]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={applyHtmlDraft}
                        className="rounded-lg bg-[#1a1a1a] px-3 py-1 text-white hover:bg-[#333]"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={syncFromEditor}
                    onFocus={() => setOpenMenu(null)}
                    data-placeholder="Describe your product..."
                    className="description-editor min-h-32 w-full bg-white p-3 text-[#1a1a1a] focus:outline-none [&_a]:text-[#1a6ce0] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#c9c9c9] [&_blockquote]:pl-3 [&_blockquote]:italic [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                  />
                )}
              </div>
              <style>{`
                .description-editor:empty:before {
                  content: attr(data-placeholder);
                  color: #8a8a8a;
                  pointer-events: none;
                }
              `}</style>

              {/* Media */}
              {selectedMediaIds.length > 0 ? (
                <div className="mb-2 mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-medium text-[#1a1a1a]">
                    <button
                      type="button"
                      onClick={toggleSelectAllMedia}
                      className="flex h-4 w-4 items-center justify-center rounded bg-[#1a1a1a] text-white"
                    >
                      {selectedMediaIds.length === mediaFiles.length ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                    </button>
                    <span>
                      {selectedMediaIds.length} file{selectedMediaIds.length > 1 ? "s" : ""} selected
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeSelectedMedia}
                    className="font-medium text-[#1a1a1a] hover:text-[#c0392b]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="mb-1.5 mt-5 block font-medium text-[#1a1a1a]">Media</label>
              )}

              {mediaFiles.length > 0 && (
                <div className="mb-3 grid grid-cols-4 gap-3 md:grid-cols-5">
                  {mediaFiles.map((m, index) => {
                    const checked = selectedMediaIds.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        draggable
                        onDragStart={() => setDragId(m.id)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverId(m.id);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          moveMedia(dragId, m.id);
                          setDragId(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDragOverId(null);
                        }}
                        className={`group relative cursor-grab overflow-hidden rounded-lg border bg-white active:cursor-grabbing ${
                          index === 0 ? "col-span-2 row-span-2" : ""
                        } aspect-square ${
                          checked ? "border-[#1a1a1a]" : "border-[#e3e3e3]"
                        } ${dragId === m.id ? "opacity-40" : ""} ${
                          dragOverId === m.id && dragId !== m.id ? "ring-2 ring-[#1a6ce0]" : ""
                        }`}
                      >
                        {m.isVideo ? (
                          <video src={m.url} className="h-full w-full object-contain" muted />
                        ) : (
                          <img
                            src={m.url}
                            alt={m.name}
                            draggable={false}
                            className="h-full w-full object-contain"
                          />
                        )}

                        {/* gray hover overlay */}
                        <div
                          className={`pointer-events-none absolute inset-0 bg-black/50 transition-opacity ${
                            checked ? "opacity-30" : "opacity-0 group-hover:opacity-100"
                          }`}
                        />

                        {/* checkbox (top-left) */}
                        <button
                          type="button"
                          onClick={() => toggleMediaSelect(m.id)}
                          className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded border transition-opacity ${
                            checked
                              ? "border-[#1a1a1a] bg-[#1a1a1a] text-white opacity-100"
                              : "border-[#c9c9c9] bg-white opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </button>

                        {/* drag handle (top-right) */}
                        <span className="absolute right-2 top-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <GripVertical className="h-4 w-4" />
                        </span>
                      </div>
                    );
                  })}

                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-[#c9c9c9] bg-white text-[#6b6b6b] hover:bg-[#f6f6f6]">
                    <Plus className="h-5 w-5" />
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleMediaUpload}
                    />
                  </label>
                </div>
              )}

              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#c9c9c9] bg-white py-8">
                <div className="mb-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSelectFileModal(true)}
                    className="rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] shadow-sm hover:bg-[#f6f6f6]"
                  >
                    Upload new
                  </button>
                  <button
                    type="button"
                    onClick={openMediaModal}
                    className="font-medium text-[#1a1a1a] underline decoration-transparent hover:decoration-[#1a1a1a]"
                  >
                    Select existing
                  </button>
                </div>
                <p className="text-[#6b6b6b]">
                  Accepts images, videos, or 3D models
                </p>
              </div>

              {/* Category */}
              <label className="mb-1.5 mt-5 block font-medium text-[#1a1a1a]">
                Category
              </label>
              <SelectField
                value={category}
                placeholder="Choose a product category"
                options={["Apparel", "Footwear", "Accessories", "Electronics", "Home goods"]}
                onChange={setCategory}
              />
              <p className="mt-2 text-[#6b6b6b]">
                Determines tax rates and adds metafields to improve search,
                filters, and cross-channel sales
              </p>
            </div>

            {/* Price card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-[#1a1a1a]">Price</h2>
              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Price
              </label>
              <div className="mb-4 flex w-full max-w-55 items-center rounded-lg border border-[#c9c9c9] px-3 py-2 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
                <span className="mr-2 text-[#6b6b6b]">Rs</span>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:outline-none"
                />
              </div>

              {additionalPricesOpen ? (
                <div className="border-t border-[#e3e3e3] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-[#1a1a1a]">
                      Additional display prices
                    </h3>
                    <button
                      type="button"
                      onClick={() => setAdditionalPricesOpen(false)}
                      aria-label="Collapse additional display prices"
                      className="text-[#6b6b6b]"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        Compare-at price
                      </label>
                      <div className="flex h-9 items-center rounded-lg border border-[#c9c9c9] px-3 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
                        <span className="mr-2 text-sm text-[#6b6b6b]">Rs</span>
                        <input
                          type="number"
                          step="0.01"
                          value={compareAt}
                          onChange={(e) => setCompareAt(e.target.value)}
                          className="w-full text-sm text-[#1a1a1a] outline-none"
                        />
                        <Info className="h-4 w-4 shrink-0 text-[#6b6b6b]" />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        Unit price
                      </label>
                      <SelectField
                        value={unitPrice}
                        options={["--"]}
                        onChange={setUnitPrice}
                      />
                    </div>
                  </div>

                  <label className="mt-4 flex items-center gap-2 text-sm text-[#1a1a1a]">
                    <input
                      type="checkbox"
                      checked={chargeTax}
                      onChange={() => setChargeTax(!chargeTax)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    Charge tax on this variant
                  </label>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-3">
                    <StaticPill label="Cost" />
                    <StaticPill label="Profit" />
                    <StaticPill label="Margin" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-4">
                  <TogglePill label="Charge tax" checked={chargeTax} onToggle={() => setChargeTax(!chargeTax)} />
                  <button
                    type="button"
                    onClick={() => setAdditionalPricesOpen(true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    {compareAt ? `Compare-at Rs ${compareAt}` : "Compare-at"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdditionalPricesOpen(true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Unit price
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdditionalPricesOpen(true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Cost per item
                  </button>
                </div>
              )}
            </div>

            {/* Inventory card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#e3e3e3] pb-4">
                <h2 className="text-sm font-semibold text-[#1a1a1a]">Inventory</h2>
                <div className="flex items-center gap-2 text-sm text-[#6b6b6b]">
                  <span>{inventoryTracked ? "Inventory tracked" : "Inventory not tracked"}</span>
                  <Toggle checked={inventoryTracked} onChange={() => setInventoryTracked(!inventoryTracked)} />
                </div>
              </div>

              {inventoryTracked && (
                <div className="mt-4 overflow-hidden rounded-lg border border-[#e3e3e3]">
                  <div className="flex items-center justify-between bg-[#fafafa] px-4 py-2.5 font-medium text-[#4a4a4a]">
                    <span>Location</span>
                    <span>Quantity</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-[15px] text-[#1a1a1a]">Shop location</span>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-24 rounded-lg border border-[#c9c9c9] px-3 py-1.5 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInventoryDetailsOpen(true)}
                    className="rounded-lg bg-[#eaeaea] px-3 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    SKU
                  </button>
                  <button
                    type="button"
                    onClick={() => setInventoryDetailsOpen(true)}
                    className="rounded-lg bg-[#eaeaea] px-3 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Barcode
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Toggle SKU and barcode details"
                  aria-expanded={inventoryDetailsOpen}
                  onClick={() => setInventoryDetailsOpen(!inventoryDetailsOpen)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6b6b6b] hover:bg-[#f6f6f6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8a8a8a]"
                >
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${inventoryDetailsOpen ? "rotate-180" : ""}`} />
                </button>
              </div>

              {inventoryDetailsOpen && (
                <div className="mt-4 rounded-xl border border-[#e3e3e3] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#1a1a1a]">More details</span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">SKU (Stock Keeping Unit)</label>
                      <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#c9c9c9] px-3 text-sm outline-none focus:border-[#1a1a1a]"
                      />
                    </div>

                    <div className="relative" ref={barcodePopupRef}>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">Barcodes</label>
                      <button
                        type="button"
                        onClick={() => setBarcodeOpen(!barcodeOpen)}
                        className="flex h-10 w-full items-center justify-between rounded-lg border border-[#c9c9c9] px-3 text-left focus:border-[#1a1a1a] focus:outline-none"
                      >
                        <span className="flex flex-wrap gap-1.5">
                          {barcodes.filter(Boolean).map((barcode, index) => (
                            <span key={`${barcode}-${index}`} className="rounded-md bg-[#eaeaea] px-2 py-0.5 text-xs text-[#4a4a4a]">{barcode}</span>
                          ))}
                        </span>
                        <ChevronDown className={`h-4 w-4 transition-transform ${barcodeOpen ? "rotate-180" : ""}`} />
                      </button>

                      {barcodeOpen && (
                        <div className="absolute left-0 right-0 z-10 mt-2 rounded-xl border border-[#e3e3e3] bg-white p-3 shadow-lg">
                          <div className="space-y-2">
                            {barcodes.map((barcode, index) => (
                              <div key={index} className="flex items-center rounded-xl border border-[#c9c9c9] bg-white focus-within:border-[#1a6ce0] focus-within:ring-1 focus-within:ring-[#1a6ce0]">
                                <span className="ml-3 text-sm text-[#6b6b6b]">#</span>
                                <input
                                  autoFocus={barcode === ""}
                                  value={barcode}
                                  onChange={(e) => updateBarcode(index, e.target.value)}
                                  placeholder="Enter barcode"
                                  className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                                />
                                <span className="flex h-9 items-center border-l border-[#e3e3e3] px-3 text-sm text-[#4a4a4a]">Custom</span>
                                <button type="button" onClick={() => removeBarcode(index)} aria-label="Delete barcode" className="flex h-9 w-10 items-center justify-center border-l border-[#e3e3e3] text-[#6b6b6b] hover:text-red-600">
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <button type="button" onClick={addBarcode} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]">
                              <Plus className="h-5 w-5" /> Add barcode
                            </button>
                            <button type="button" onClick={clearBarcodes} className="rounded-lg px-2 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50">Clear all</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <input id="continue-selling" type="checkbox" checked={sellOutOfStock} onChange={(e) => setSellOutOfStock(e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
                    <label htmlFor="continue-selling" className="text-sm text-[#1a1a1a]">Continue selling when out of stock</label>
                    <span className="rounded-md bg-[#eaeaea] px-2 py-0.5 text-xs text-[#6b6b6b]">POS excluded</span>
                  </div>
                </div>
              )}
            </div>

            {/* Shipping card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">Shipping</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[#4a4a4a]">Physical product</span>
                  <Toggle
                    checked={physicalProduct}
                    onChange={() => setPhysicalProduct(!physicalProduct)}
                  />
                </div>
              </div>

              {physicalProduct && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <div className="mb-1.5 flex items-center gap-1">
                      <label className="font-medium text-[#1a1a1a]">
                        Package
                      </label>
                      <Info className="h-3.5 w-3.5 text-[#8a8a8a]" />
                    </div>
                    <button className="flex w-full items-center gap-2 rounded-lg border border-[#c9c9c9] px-3 py-2 text-left text-[#1a1a1a] hover:bg-[#f6f6f6]">
                      <Package className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">
                        Store default • Sample box - 22 x 13.7 x 4.2 cm, 0 kg
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#6b6b6b]" />
                    </button>
                  </div>

                  <div className="w-full sm:w-40">
                    <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                      Product weight
                    </label>
                    <div className="flex">
                      <input
                        type="number"
                        step="0.1"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full rounded-l-lg border border-r-0 border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none"
                      />
                      <select
                        value={weightUnit}
                        onChange={(e) => setWeightUnit(e.target.value)}
                        className="cursor-pointer rounded-r-lg border border-[#c9c9c9] bg-white px-2.5 py-2 text-[#1a1a1a] hover:bg-[#f6f6f6] focus:outline-none"
                      >
                        <option value="kg">kg</option>
                        <option value="g">g</option>
                        <option value="lb">lb</option>
                        <option value="oz">oz</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-4">
                <StaticPill label="Country of origin" />
                <StaticPill label="HS Code" />
              </div>
            </div>

            {/* Color options */}
            <ColorOptionCard
              variantOptions={productOptions}
              onOptionsChange={syncColorOptionCards}
            />

            {/* Variants */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-[#1a1a1a]">Variants</h2>

              {productOptions.some((opt) => opt.editing) && (
                <div className="mb-4 flex flex-col gap-3">
                  {productOptions
                    .filter((opt) => opt.editing)
                    .map((opt) => (
                      <OptionEditor
                        key={opt.id}
                        option={opt}
                        onNameChange={(name) => updateOptionName(opt.id, name)}
                        onValueChange={(i, v) => updateOptionValue(opt.id, i, v)}
                        onRemoveValue={(i) => removeOptionValue(opt.id, i)}
                        onDelete={() => deleteOption(opt.id)}
                        onDone={() => finishOption(opt.id)}
                      />
                    ))}
                </div>
              )}

              <div className="relative inline-block">
                <button
                  type="button"
                  onClick={() => setShowAddOptionMenu((v) => !v)}
                  className="flex items-center gap-2 text-[#1a1a1a] hover:text-[#4a4a4a]"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>
                    {productOptions.length
                      ? "Add another option"
                      : "Add options like size or color"}
                  </span>
                </button>

                {showAddOptionMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowAddOptionMenu(false)}
                    />
                    <div className="absolute left-0 top-full z-20 mt-2 w-72 overflow-hidden rounded-xl border border-[#e3e3e3] bg-white shadow-xl">
                      <div className="flex items-center gap-2 border-b border-[#e3e3e3] px-3 py-2.5">
                        <Search className="h-4 w-4 text-[#8a8a8a]" />
                        <input
                          type="text"
                          autoFocus
                          value={optionSearchQuery}
                          onChange={(e) => setOptionSearchQuery(e.target.value)}
                          placeholder="Search"
                          className="w-full text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:outline-none"
                        />
                      </div>
                      <p className="px-4 py-3 text-[#8a8a8a]">
                        No compatible metafields available
                      </p>
                      <button
                        type="button"
                        onClick={createCustomOption}
                        className="flex w-full items-center gap-2 border-t border-[#e3e3e3] px-4 py-2.5 text-left font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
                      >
                        <PlusCircle className="h-4 w-4" />
                        <span>Create custom option</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {variantRows.length > 0 && (
                <div className="mt-5 border-t border-[#e3e3e3] pt-4">
                  <div className="overflow-hidden rounded-lg border border-[#e3e3e3]">
                    <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 bg-[#fafafa] px-4 py-2.5 font-medium text-[#4a4a4a]">
                      <span>Variant</span>
                      <span>Price</span>
                      <span>Available</span>
                      <span>Publishing</span>
                    </div>
                    {variantRows.map((row) => {
                      const data = getVariantData(row.key);
                      return (
                        <div
                          key={row.key}
                          className="grid grid-cols-[2fr_1fr_1fr_1fr] items-center gap-2 border-t border-[#e3e3e3] px-4 py-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <label
                              title="Upload variant image"
                              className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded border border-[#e3e3e3] bg-[#fafafa] text-[#1a6ce0] hover:border-[#1a6ce0]"
                            >
                              {data.image ? (
                                <img
                                  src={data.image}
                                  alt={row.values.join(" / ")}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <ImageIcon className="h-4 w-4" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleVariantImageUpload(row.key, e)}
                              />
                            </label>
                            <span
                              onClick={() => setSelectedVariantKey(row.key)}
                              className="cursor-pointer truncate text-[#1a6ce0] hover:underline"
                            >
                              {row.values.join(" / ")}
                            </span>
                          </div>
                          <div className="flex items-center rounded-lg border border-[#c9c9c9] px-2 py-1.5">
                            <span className="mr-1 text-[#6b6b6b]">Rs</span>
                            <input
                              type="number"
                              step="0.01"
                              value={data.price}
                              onChange={(e) =>
                                updateVariantField(row.key, "price", e.target.value)
                              }
                              className="w-full text-[#1a1a1a] focus:outline-none"
                            />
                          </div>
                          <input
                            type="number"
                            value={data.available}
                            onChange={(e) =>
                              updateVariantField(row.key, "available", e.target.value)
                            }
                            className="w-20 rounded-lg border border-[#c9c9c9] px-2 py-1.5 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none"
                          />
                          <div className="flex items-center gap-1.5 text-[#6b6b6b]">
                            <Users className="h-4 w-4" />
                            <span>0</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[#1a6ce0]">
                    Total inventory at Shop location: {totalAvailable} available
                  </p>
                </div>
              )}
            </div>

            {/* Product metafields */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">
                  Product metafields
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="font-medium text-[#1a6ce0] hover:underline"
                  >
                    View all
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/settings/metafields/add")}
                    className="rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] shadow-sm hover:bg-[#f6f6f6]"
                  >
                    Add definition
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {metafieldDefinitionsLoading && (
                  <p role="status" className="text-sm text-[#6b6b6b]">
                    Loading product metafields...
                  </p>
                )}
                {metafieldDefinitions.flatMap((definition) =>
                  (definition.fields || []).map((field) => {
                    const value = productMetafields[field.key] ?? (field.type === "Boolean" ? false : "");
                    const displayValue = Array.isArray(value)
                      ? value.join("\n")
                      : String(value ?? "");
                    const updateValue = (nextValue) =>
                      updateProductMetafield(
                        field.key,
                        field.isList
                          ? nextValue.split("\n").map((item) => item.trim()).filter(Boolean)
                          : nextValue,
                      );
                    const isBoolean = field.type === "Boolean";
                    const isNumber = field.type === "Integer" || field.type === "Decimal";
                    const inputType = field.type === "Date"
                      ? "date"
                      : field.type === "Date and time"
                        ? "datetime-local"
                        : field.type === "URL"
                          ? "url"
                          : isNumber
                            ? "number"
                            : "text";
                    const isMultiline =
                      field.type === "Multi-line text" ||
                      field.type === "Rich text" ||
                      field.isList;

                    return (
                      <div key={`${definition._id}-${field.key}`} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4">
                        <label htmlFor={`product-metafield-${definition._id}-${field.key}`} className="w-40 shrink-0 pt-2 text-[#4a4a4a]" title={field.description}>
                          {field.label}
                        </label>
                        {isBoolean ? (
                          <input
                            id={`product-metafield-${definition._id}-${field.key}`}
                            type="checkbox"
                            checked={Boolean(value)}
                            onChange={(e) => updateProductMetafield(field.key, e.target.checked)}
                            className="mt-3 h-4 w-4 rounded border-[#c9c9c9] accent-gray-900"
                          />
                        ) : isMultiline ? (
                          <textarea
                            id={`product-metafield-${definition._id}-${field.key}`}
                            value={displayValue}
                            onChange={(e) => updateValue(e.target.value)}
                            rows={3}
                            className="w-full resize-y rounded-lg border border-[#c9c9c9] bg-white px-3 py-2 text-[#1a1a1a] outline-none placeholder:text-[#8a8a8a] focus:border-[#1a1a1a] focus:ring-1 focus:ring-[#1a1a1a]"
                          />
                        ) : (
                          <input
                            id={`product-metafield-${definition._id}-${field.key}`}
                            type={inputType}
                            value={displayValue}
                            onChange={(e) => updateValue(e.target.value)}
                            className="w-full rounded-lg border border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
                          />
                        )}
                      </div>
                    );
                  })
                )}
                {!metafieldDefinitionsLoading &&
                  !metafieldDefinitionsError &&
                  metafieldDefinitions.every((definition) => !(definition.fields || []).length) && (
                    <p className="text-sm text-[#6b6b6b]">
                      No product metafield inputs yet. Add a definition to show custom fields here.
                    </p>
                  )}
                {metafieldDefinitionsError && (
                  <p className="text-sm text-[#c0392b]">{metafieldDefinitionsError}</p>
                )}
              </div>
            </div>

            {/* Search engine listing */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">
                  Search engine listing
                </h2>
                <button className="text-[#4a4a4a] hover:text-[#1a1a1a]">
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
              {title || descriptionHtml ? (
                <div>
                  <p className="mb-0.5 truncate text-[#1a6ce0]">
                    {title || "Product title"}
                  </p>
                  <p className="mb-0.5 truncate text-[#0a7d3c]">
                    yourstore.com › products › {(title || "product").toLowerCase().replace(/\s+/g, "-")}
                  </p>
                  <p className="line-clamp-2 text-[#4a4a4a]">
                    {htmlToPlainText(descriptionHtml) || "Add a description to see it here."}
                  </p>
                </div>
              ) : (
                <p className="text-[#6b6b6b]">
                  Add a title and description to see how this product might
                  appear in a search engine listing
                </p>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-5">
            {/* Status */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-semibold text-[#1a1a1a]">Status</h2>
              <SelectField
                value={status}
                options={["Active", "Draft", "Archived"]}
                onChange={setStatus}
              />
            </div>

            {/* Publishing */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">Publishing</h2>
                <button className="text-[#4a4a4a] hover:text-[#1a1a1a]">
                  <SlidersHorizontal className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-[#1a1a1a]">
                <Users className="h-4 w-4" />
                <span>All channels</span>
              </div>
            </div>

            {/* Product organization */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-1.5">
                <h2 className="font-semibold text-[#1a1a1a]">
                  Product organization
                </h2>
                <Info className="h-3.5 w-3.5 text-[#8a8a8a]" />
              </div>

              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Type
              </label>
              <div className="mb-4">
                <SelectField
                  value={type}
                  options={["None", "Apparel", "Footwear", "Digital"]}
                  onChange={setType}
                />
              </div>

              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Vendor
              </label>
              <div className="mb-4">
                <SelectField
                  value={vendor}
                  options={["None", "My Store", "Nike", "Adidas", "Custom"]}
                  onChange={setVendor}
                />
              </div>

              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Collections
              </label>
              <div className="mb-4">
                <StaticPill label="Add collections" withPlus />
              </div>

              <label className="mb-1.5 block font-medium text-[#1a1a1a]">
                Tags
              </label>
              <StaticPill label="Add tags" withPlus />
            </div>

            {/* Theme template */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-semibold text-[#1a1a1a]">
                Theme template
              </h2>
              <SelectField
                value={template}
                options={["Default product", "Bundle template", "Gift card template"]}
                onChange={setTemplate}
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="mt-5 flex items-center justify-end gap-3">
          {saveError && <span className="text-[#c0392b]">{saveError}</span>}
          {saved && (
            <span className="flex items-center gap-1 text-[#0a7d3c]">
              <Check className="h-4 w-4" /> Saved
            </span>
          )}
          {!isValid && (
            <span className="text-[#6b6b6b]">Add a title to save</span>
          )}
          <button
            onClick={handleSave}
            disabled={!isValid || isSaving}
            className={`rounded-lg px-4 py-2 font-medium transition-colors ${
              isValid && !isSaving
                ? "cursor-pointer bg-[#1a1a1a] text-white hover:bg-[#333]"
                : "cursor-not-allowed bg-[#e3e3e3] text-[#a8a8a8]"
            }`}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {showMediaModal && (
        <MediaSelectModal
          files={filteredModalMedia}
          selectedIds={modalSelectedIds}
          onToggle={toggleModalSelect}
          onUpload={handleModalUpload}
          onSearch={setModalSearch}
          searchValue={modalSearch}
          sortValue={modalSort}
          onSortChange={setModalSort}
          showSortMenu={showSortMenu}
          onToggleSortMenu={() => setShowSortMenu((v) => !v)}
          onCloseSortMenu={() => setShowSortMenu(false)}
          viewMode={modalView}
          showViewMenu={showViewMenu}
          onToggleViewMenu={() => setShowViewMenu((v) => !v)}
          onCloseViewMenu={() => setShowViewMenu(false)}
          onViewChange={setModalView}
          onCancel={() => setShowMediaModal(false)}
          onDone={confirmMediaSelection}
        />
      )}

      {showSelectFileModal && (
        <SelectFileModal
          onClose={() => setShowSelectFileModal(false)}
          onDone={(selectedFiles) => {
            // map the modal's file objects ({id, name, type, src}) into the
            // shape this page's mediaFiles list expects ({id, url, name, isVideo})
            const newMedia = selectedFiles
              .filter((f) => f?.src)
              .map((f) => ({
                id: f.id,
                url: f.src,
                name: f.name,
                isVideo: (f.type || "").toUpperCase() === "MP4" || (f.type || "").toUpperCase() === "MOV",
                createdAt: Date.now(),
              }));
            setMediaFiles((prev) => [...prev, ...newMedia]);
            setShowSelectFileModal(false);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Reusable pieces ---------- */

function ColorOptionEditor({
  option,
  meta,
  onMetaChange,
  onNameChange,
  onValueChange,
  onRemoveValue,
  onDelete,
  onDone,
}) {
  const canFinish = option.name.trim() && option.values.some((v) => v.trim());

  return (
    <div className="rounded-lg border border-[#e3e3e3] p-4">
      <div className="mb-3 flex items-center justify-between">
        <label className="font-medium text-[#1a1a1a]">Option name</label>
        <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-xs text-cyan-700">
          Color
        </span>
      </div>
      <input
        value={option.name}
        onChange={(e) => onNameChange(e.target.value)}
        className="mb-3 w-full rounded-lg border border-[#c9c9c9] px-3 py-2 focus:border-[#1a1a1a] focus:outline-none"
        aria-label="Color option name"
      />
      <div className="flex flex-col gap-2">
        {option.values.map((value, index) => {
          const key = `${option.id}:${index}`;
          const valueMeta = meta[key] || {};
          return (
            <div key={key} className="flex items-center gap-2">
              <input
                type="color"
                value={valueMeta.color || "#ffffff"}
                onChange={(e) => onMetaChange(index, { color: e.target.value })}
                className="h-9 w-9 cursor-pointer rounded border border-[#c9c9c9] bg-white p-0.5"
                aria-label={`Color for ${value || "option value"}`}
              />
              <input
                value={value}
                onChange={(e) => onValueChange(index, e.target.value)}
                placeholder="e.g. Red"
                className="min-w-0 flex-1 rounded-lg border border-[#c9c9c9] px-3 py-2 focus:border-[#1a1a1a] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onRemoveValue(index)}
                className="rounded-lg p-2 text-[#6b6b6b] hover:bg-[#f6f6f6] hover:text-[#c0392b]"
                aria-label={`Remove ${value || "color"} value`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="rounded-full bg-red-100 px-4 py-1.5 font-medium text-red-700 hover:bg-red-200"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={!canFinish}
          className="rounded-full bg-neutral-900 px-4 py-1.5 font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function OptionEditor({ option, onNameChange, onValueChange, onRemoveValue, onDelete, onDone }) {
  const canFinish = option.name.trim() && option.values.some((v) => v.trim());
  return (
    <div className="rounded-lg border border-[#e3e3e3] p-4">
      <div className="mb-1.5 flex items-center justify-between">
        <label className="font-medium text-[#1a1a1a]">Option name</label>
        <Database className="h-4 w-4 text-[#8a8a8a]" />
      </div>
      <input
        type="text"
        value={option.name}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Size"
        autoFocus
        className="mb-4 w-full rounded-lg border border-[#c9c9c9] bg-[#fafafa] px-3 py-2 text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:border-[#1a1a1a] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
      />

      <label className="mb-1.5 block font-medium text-[#1a1a1a]">
        Option values
      </label>
      <div className="flex flex-col gap-2">
        {option.values.map((val, i) => (
          <div key={i} className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 shrink-0 text-[#c9c9c9]" />
            <input
              type="text"
              value={val}
              onChange={(e) => onValueChange(i, e.target.value)}
              placeholder={i === 0 ? "Medium" : "Add another value"}
              className="w-full rounded-lg border border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
            />
            {option.values.length > 1 && val.trim() !== "" && (
              <button
                type="button"
                onClick={() => onRemoveValue(i)}
                className="shrink-0 text-[#8a8a8a] hover:text-[#1a1a1a]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="font-medium text-[#c0392b] hover:text-[#a03024]"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={!canFinish}
          className={`rounded-lg px-4 py-2 font-medium ${
            canFinish
              ? "bg-[#1a1a1a] text-white hover:bg-[#333]"
              : "cursor-not-allowed bg-[#e3e3e3] text-[#a8a8a8]"
          }`}
        >
          Done
        </button>
      </div>
    </div>
  );
}

/* ---------- Variant detail page ---------- */

function VariantDetailPage({
  productTitle,
  productImage,
  status,
  variantRows,
  activeIndex,
  optionName,
  savedOptionColor,
  optionColors,
  sidebarSearch,
  onSidebarSearch,
  getVariantData,
  onSelectVariant,
  onBack,
  onUpdateField,
  onUpdateMetafield,
  onImageUpload,
  onUpdateOptionColor,
  onSave,
  isSaving,
}) {
  const activeRow = variantRows[activeIndex];
  const key = activeRow.key;
  const data = getVariantData(key);
  const variantName = activeRow.values.join(" / ");
  const swatchColor = "transparent";
  const [optionMenuOpen, setOptionMenuOpen] = useState(false);
  const [editedOptionValue, setEditedOptionValue] = useState(activeRow.values[0] || "");
  const [displayOptionValue, setDisplayOptionValue] = useState(activeRow.values[0] || "");
  const [optionEditOpen, setOptionEditOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [replaceQuery, setReplaceQuery] = useState("");
  const [optionColor, setOptionColor] = useState(savedOptionColor || swatchColor);
  const [baseColor, setBaseColor] = useState("Beige");
  const [basePattern, setBasePattern] = useState("Solid");
  const [optionImage, setOptionImage] = useState(null);
  const [handleEditOpen, setHandleEditOpen] = useState(false);
  const [definitionMenuOpen, setDefinitionMenuOpen] = useState(false);
  const normalizedOptionColor = /^#0{1,6}$/i.test(optionColor)
    ? "#000000"
    : /^#[0-9a-f]{3}$/i.test(optionColor)
    ? `#${optionColor
        .slice(1)
        .split("")
        .map((char) => char + char)
        .join("")}`
    : /^#[0-9a-f]{6}$/i.test(optionColor)
    ? optionColor
    : "transparent";
  const defaultReplaceEntries = [
    { label: "03 Goji Cocoa - Brown", color: "#b71916" },
    { label: "04 Beige", color: "#dcb4a0" },
    { label: "03 Nude", color: "#cdb0a2" },
    { label: "02 Vanilla", color: "#efc0a0" },
    { label: "01 Ivory", color: "#e2c5b2" },
    { label: "10 Blushy", color: "#b0213f" },
    { label: "09 Hotty", color: "#a31535" },
    { label: "08 Honey", color: "#8b4a55" },
    { label: "07 Nudy", color: "#8a4a3c" },
    { label: "06 Chillie", color: "#9a5560" },
  ];
  const savedReplaceEntries = (optionColors || [])
    .map((savedColor, index) => ({
      label: activeRow.values[index] || "",
      color: savedColor?.color,
    }))
    .filter((entry) => entry.label && /^#[0-9a-f]{3,6}$/i.test(entry.color || ""));
  const replaceEntries = [
    {
      label: displayOptionValue || activeRow.values[0] || variantName,
      color: normalizedOptionColor,
    },
    ...savedReplaceEntries,
    ...defaultReplaceEntries,
  ].filter(
    (entry, index, entries) =>
      entry.color !== "transparent" &&
      entries.findIndex((candidate) => candidate.label === entry.label) === index
  );
  const filteredReplaceEntries = replaceEntries.filter((entry) =>
    entry.label.toLowerCase().includes(replaceQuery.trim().toLowerCase())
  );
  const [handleValue, setHandleValue] = useState(
    `${(displayOptionValue || variantName).toLowerCase().replace(/\s+/g, "-")}-1`
  );

  if (optionEditOpen) {
    return (
      <div className="min-h-screen w-full bg-white text-[#1a1a1a]">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Database className="h-3.5 w-3.5 text-[#4a4a4a]" />
            {displayOptionValue || variantName}
          </div>
          <button
            type="button"
            onClick={() => setOptionEditOpen(false)}
            aria-label="Close color option editor"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3e3e3] text-[#4a4a4a] shadow-sm hover:bg-[#f6f6f6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-auto max-w-226.25 px-0 pt-7">
          <div className="grid grid-cols-[632px_232px] gap-9">
            <div className="rounded-2xl border border-[#e3e3e3] bg-white px-3.5 py-3.5 shadow-sm">
              <div className="grid grid-cols-[178px_1fr] items-center gap-x-8 gap-y-4 text-xs">
                <span className="font-medium">Label * <Info className="ml-1 inline h-3 w-3" /></span>
                <input
                  value={editedOptionValue}
                  onChange={(e) => {
                    setEditedOptionValue(e.target.value);
                    setDisplayOptionValue(e.target.value);
                  }}
                  className="h-8 w-fit min-w-36 rounded-full bg-[#f1f1f1] px-3 text-xs outline-none focus:ring-1 focus:ring-[#1a1a1a]"
                  aria-label="Option label"
                />

                <span className="font-medium">Color</span>
                <div className="flex items-center gap-2">
                  <label className="flex w-fit items-center gap-2 rounded-full bg-[#f1f1f1] px-2.5 py-1.5">
                    <span
                      className="relative h-4 w-4 shrink-0 overflow-hidden rounded-sm border border-[#c9c9c9]"
                      style={{
                        backgroundColor: /^(?:#0{1,6}|#(?:[0-9a-f]{3}){1,2})$/i.test(optionColor)
                          ? /^#0{1,6}$/i.test(optionColor)
                            ? "#000000"
                            : optionColor
                          : "transparent",
                      }}
                    >
                      <input
                        type="color"
                        value={
                          /^#[0-9a-f]{6}$/i.test(optionColor)
                            ? optionColor
                            : "#000000"
                        }
                        onChange={(e) => {
                          const nextColor = e.target.value;
                          setOptionColor(nextColor);
                          onUpdateOptionColor(optionName, activeRow.values[0], nextColor);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label="Option color picker"
                      />
                    </span>
                    <input
                      type="text"
                      value={optionColor}
                      onChange={(e) => {
                        const nextColor = e.target.value;
                        setOptionColor(nextColor);
                        onUpdateOptionColor(optionName, activeRow.values[0], nextColor);
                      }}
                      placeholder="#000000"
                      onBlur={() => {
                        const value = optionColor.trim();
                        if (/^#[0-9a-f]{3}$/i.test(value)) {
                          setOptionColor(
                            `#${value
                              .slice(1)
                              .split("")
                              .map((char) => char + char)
                              .join("")}`
                          );
                        }
                      }}
                      className="w-20 bg-transparent text-xs uppercase outline-none"
                      aria-label="Color hex value"
                    />
                  </label>
                </div>

                <span className="font-medium">Image</span>
                <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[#e3e3e3] px-2.5 py-1.5 hover:bg-[#f6f6f6]">
                  {optionImage ? (
                    <img src={optionImage} alt="" className="h-4 w-4 rounded object-cover" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  {optionImage ? "Change" : "Add"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setOptionImage(URL.createObjectURL(file));
                    }}
                  />
                </label>

                <span className="font-medium">Base color *</span>
                <label className="flex w-fit items-center gap-2 rounded-full bg-[#f1f1f1] px-2.5 py-1.5">
                  <span
                    className="h-3.5 w-3.5 rounded"
                    style={{
                      backgroundColor: baseColor === "Beige" ? "#d9c2a7" : baseColor,
                    }}
                  />
                  <select
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="cursor-pointer appearance-none bg-transparent outline-none"
                    aria-label="Base color"
                  >
                    <option>Beige</option>
                    <option>Black</option>
                    <option>White</option>
                    <option>Brown</option>
                    <option>Red</option>
                  </select>
                  <ChevronDown className="h-3 w-3" />
                  <Plus className="h-3.5 w-3.5" />
                </label>

                <span className="font-medium">Base pattern *</span>
                <label className="flex w-fit items-center gap-2 rounded-full bg-[#f1f1f1] px-2.5 py-1.5">
                  <select
                    value={basePattern}
                    onChange={(e) => setBasePattern(e.target.value)}
                    className="cursor-pointer appearance-none bg-transparent outline-none"
                    aria-label="Base pattern"
                  >
                    <option>Solid</option>
                    <option>Striped</option>
                    <option>Patterned</option>
                  </select>
                  <ChevronDown className="h-3 w-3" />
                </label>
              </div>
            </div>

            <aside className="pt-1">
              <div className="relative flex items-center justify-between text-xs">
                <h3 className="font-medium">Color</h3>
                <button
                  type="button"
                  onClick={() => setDefinitionMenuOpen((open) => !open)}
                  aria-label="More color actions"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eaeaea] text-[#6b6b6b] hover:bg-[#dedede]"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {definitionMenuOpen && (
                  <div className="absolute right-0 top-8 z-20 w-36 overflow-hidden rounded-xl border border-[#e3e3e3] bg-white p-1 shadow-lg">
                    <button
                      type="button"
                      onClick={() => setDefinitionMenuOpen(false)}
                      className="w-full rounded-lg px-2.5 py-2 text-left text-xs text-[#1a1a1a] hover:bg-[#f6f6f6]"
                    >
                      View definition
                    </button>
                    <button
                      type="button"
                      onClick={() => setDefinitionMenuOpen(false)}
                      className="w-full rounded-lg px-2.5 py-2 text-left text-xs text-[#1a1a1a] hover:bg-[#f6f6f6]"
                    >
                      View all entries
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-3 text-xs text-[#6b6b6b]">by Shopify</p>
              <div className="my-4 border-t border-[#e3e3e3]" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6b6b6b]">Handle</span>
                <button
                  type="button"
                  onClick={() => setHandleEditOpen((open) => !open)}
                  aria-label="Edit handle"
                  className="text-[#6b6b6b] hover:text-[#1a1a1a]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              {handleEditOpen ? (
                <div className="mt-3">
                  <div className="flex items-center rounded-lg border border-[#1a6ce0] px-3 py-1.5 shadow-[0_0_0_2px_rgba(26,108,224,0.12)]">
                    <input
                      autoFocus
                      value={handleValue}
                      maxLength={255}
                      onChange={(e) => setHandleValue(e.target.value)}
                      className="min-w-0 flex-1 text-xs outline-none"
                      aria-label="Handle"
                    />
                    <span className="text-xs text-[#6b6b6b]">
                      {handleValue.length}/255
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#4a4a4a]">
                    Editing will impact anywhere this handle is hard-coded
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs">{handleValue}</p>
              )}
            </aside>
          </div>

          <div className="mt-7">
            <h3 className="mb-3 text-xs font-medium">References <Info className="ml-1 inline h-3.5 w-3.5 text-[#6b6b6b]" /></h3>
            <div className="flex items-center gap-3 rounded-2xl border border-[#e3e3e3] px-3 py-2.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-[#e3e3e3] bg-[#fafafa]">
                {productImage ? <img src={productImage} alt={productTitle} className="h-full w-full object-cover" /> : <ImageIcon className="h-4 w-4 text-[#a4a4a4]" />}
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium">{productTitle}</p>
                <p className="text-xs text-[#6b6b6b]">{optionName}</p>
              </div>
              <span className="text-xs text-[#4a4a4a]">Product</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredSidebarRows = variantRows.filter((r) =>
    r.values.join(" / ").toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  const goPrev = () => {
    if (activeIndex > 0) onSelectVariant(variantRows[activeIndex - 1].key);
  };
  const goNext = () => {
    if (activeIndex < variantRows.length - 1) onSelectVariant(variantRows[activeIndex + 1].key);
  };

  const statusBadgeClass =
    status === "Active"
      ? "bg-[#dff5e6] text-[#0a7d3c]"
      : status === "Draft"
      ? "bg-[#eaeaea] text-[#4a4a4a]"
      : "bg-[#fdeaea] text-[#c0392b]";

  return (
    <div className="min-h-screen w-full bg-[#f1f1f1] text-[#1a1a1a] text-sm">
      <div className="mx-auto max-w-300 px-8 py-6">
        {/* Breadcrumb + top actions */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-[#1a1a1a]">
            <button type="button" onClick={onBack} className="text-[#4a4a4a] hover:text-[#1a1a1a]">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-[#8a8a8a]" />
            <span className="text-[#6b6b6b]">{productTitle}</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#8a8a8a]" />
            <span>{variantName}</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]">
              <Copy className="h-3.5 w-3.5" />
              <span>Duplicate</span>
            </button>
            <button className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]">
              <span>More actions</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center overflow-hidden rounded-lg border border-[#c9c9c9] bg-white">
              <button
                type="button"
                onClick={goPrev}
                disabled={activeIndex === 0}
                className="flex h-8 w-8 items-center justify-center border-r border-[#c9c9c9] text-[#4a4a4a] hover:bg-[#f6f6f6] disabled:cursor-not-allowed disabled:text-[#c9c9c9]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={activeIndex === variantRows.length - 1}
                className="flex h-8 w-8 items-center justify-center text-[#4a4a4a] hover:bg-[#f6f6f6] disabled:cursor-not-allowed disabled:text-[#c9c9c9]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
          {/* LEFT SIDEBAR: product + variant list */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#e3e3e3] bg-white p-4 shadow-sm lg:h-fit">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e3e3e3] bg-[#fafafa]">
                {productImage ? (
                  <img src={productImage} alt={productTitle} className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-4 w-4 text-[#a4a4a4]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-[#1a1a1a]">{productTitle}</p>
                <span
                  className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass}`}
                >
                  {status}
                </span>
              </div>
            </div>
            <p className="text-[#6b6b6b]">{variantRows.length} variants</p>

            <div className="flex items-center gap-2 rounded-lg border border-[#c9c9c9] px-3 py-2 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
              <Search className="h-4 w-4 text-[#8a8a8a]" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => onSidebarSearch(e.target.value)}
                placeholder="Search variants"
                className="w-full text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button className="flex items-center gap-1 rounded-full border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]">
                <span>{optionName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6b6b6b]" />
              </button>
              <button className="flex items-center gap-1 rounded-full border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]">
                <span>Sales channels</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6b6b6b]" />
              </button>
            </div>

            <p className="mt-1 text-[#6b6b6b]">{variantRows.length} variants</p>

            <div className="flex flex-col overflow-hidden rounded-lg border border-[#e3e3e3]">
              {filteredSidebarRows.map((r) => {
                const isActive = r.key === key;
                const rData = getVariantData(r.key);
                const optionValueIndex = r.values.findIndex((value) => value === r.values[0]);
                const savedSwatch = optionValueIndex >= 0
                  ? optionColors?.[optionValueIndex]?.color
                  : "";
                const rSwatch = savedSwatch || "transparent";
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => onSelectVariant(r.key)}
                    className={`flex items-center gap-2.5 border-b border-[#e3e3e3] px-3 py-2.5 text-left last:border-b-0 ${
                      isActive ? "bg-[#f0f0f0]" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#e3e3e3] bg-white">
                      {rData.image ? (
                        <img src={rData.image} alt={r.values.join(" / ")} className="h-full w-full object-contain" />
                      ) : (
                        <span
                          className="h-full w-full"
                          style={{ backgroundColor: rSwatch }}
                        />
                      )}
                    </div>
                    <span className={`truncate ${isActive ? "font-medium text-[#1a1a1a]" : "text-[#1a1a1a]"}`}>
                      {r.values.join(" / ")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: variant detail form */}
          <div className="flex flex-col gap-5">
            {/* Header card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <label className="relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#e3e3e3] bg-[#fafafa] hover:border-[#1a6ce0]">
                  {data.image ? (
                    <img src={data.image} alt={variantName} className="h-full w-full object-contain" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-[#a4a4a4]" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onImageUpload(key, e)}
                  />
                </label>
                <div>
                  <p className="font-semibold text-[#1a1a1a]">{variantName}</p>
                  <div className="mt-1 flex items-center gap-3 text-[#6b6b6b]">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      All channels
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="h-3.5 w-3.5" />
                      None
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Color / option value card */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="font-medium text-[#1a1a1a]">{optionName}</label>
                <Database className="h-4 w-4 text-[#8a8a8a]" />
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOptionMenuOpen(!optionMenuOpen)}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#c9c9c9] px-3 py-2 text-left hover:bg-[#fafafa]"
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-sm"
                    style={{ backgroundColor: normalizedOptionColor }}
                  />
                  <span className="flex-1 text-[#1a6ce0]">
                    {displayOptionValue || variantName}
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#6b6b6b]" />
                </button>

                {optionMenuOpen && (
                  <div className="absolute left-0 top-full z-10 mt-1 w-68.75 overflow-hidden rounded-2xl border border-[#e3e3e3] bg-white shadow-lg">
                    {replaceOpen ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setReplaceOpen(false);
                            setReplaceQuery("");
                          }}
                          className="flex items-center gap-2 px-3 pb-2 pt-3 text-sm font-semibold text-[#1a1a1a]"
                        >
                          <ChevronRight className="h-4 w-4 rotate-180" />
                          Replace value
                        </button>
                        <div className="px-2.5 pb-2">
                          <div className="flex items-center gap-2 rounded-xl border border-[#1a6ce0] px-3 py-2 shadow-[0_0_0_2px_rgba(26,108,224,0.12)]">
                            <Search className="h-4 w-4 text-[#6b6b6b]" />
                            <input
                              autoFocus
                              type="text"
                              value={replaceQuery}
                              onChange={(e) => setReplaceQuery(e.target.value)}
                              placeholder="Search entries"
                              className="w-full text-sm outline-none placeholder:text-[#6b6b6b]"
                            />
                          </div>
                        </div>
                        <div className="max-h-80 overflow-y-auto px-2.5">
                          {filteredReplaceEntries.map((entry) => (
                            <button
                              key={entry.label}
                              type="button"
                              onClick={() => {
                                setEditedOptionValue(entry.label);
                                setDisplayOptionValue(entry.label);
                                setOptionColor(entry.color);
                                onUpdateOptionColor(optionName, activeRow.values[0], entry.color);
                                setReplaceOpen(false);
                                setOptionMenuOpen(false);
                                setReplaceQuery("");
                              }}
                              className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-[#eaeaea]"
                            >
                              <span
                                className="h-6 w-6 shrink-0 rounded-md"
                                style={{ backgroundColor: entry.color }}
                              />
                              {entry.label}
                            </button>
                          ))}
                        </div>
                        <div className="border-t border-[#e3e3e3] px-2.5 py-2">
                          <button
                            type="button"
                            onClick={() => {
                              const label = replaceQuery.trim();
                              if (!label) return;
                              setEditedOptionValue(label);
                              setDisplayOptionValue(label);
                              setOptionColor(normalizedOptionColor);
                              onUpdateOptionColor(
                                optionName,
                                activeRow.values[0],
                                normalizedOptionColor
                              );
                              setReplaceOpen(false);
                              setOptionMenuOpen(false);
                              setReplaceQuery("");
                            }}
                            className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-semibold hover:bg-[#f6f6f6]"
                          >
                            <PlusCircle className="h-4 w-4" />
                            Add new entry
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionEditOpen(true);
                        setOptionMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[#1a1a1a] hover:bg-[#f6f6f6]"
                    >
                      <Pencil className="h-4 w-4 text-[#6b6b6b]" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplaceOpen(true);
                        setReplaceQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[#1a1a1a] hover:bg-[#f6f6f6]"
                    >
                      <span className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-[#6b6b6b]" />
                        Replace
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#6b6b6b]" />
                    </button>
                      </>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* Price */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-[#1a1a1a]">Price</h2>
              <label className="mb-1.5 block font-medium text-[#1a1a1a]">Price</label>
              <div className="mb-4 flex w-full max-w-55 items-center rounded-lg border border-[#c9c9c9] px-3 py-2 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
                <span className="mr-2 text-[#6b6b6b]">Rs</span>
                <input
                  type="number"
                  step="0.01"
                  value={data.price}
                  onChange={(e) => onUpdateField(key, "price", e.target.value)}
                  placeholder="0.00"
                  className="w-full text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:outline-none"
                />
              </div>

              {data.additionalPricesOpen ? (
                <div className="border-t border-[#e3e3e3] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-[#1a1a1a]">
                      Additional display prices
                    </h3>
                    <button
                      type="button"
                      onClick={() => onUpdateField(key, "additionalPricesOpen", false)}
                      aria-label="Collapse additional display prices"
                      className="text-[#6b6b6b]"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        Compare-at price
                      </label>
                      <div className="flex h-9 items-center rounded-lg border border-[#c9c9c9] px-3 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
                        <span className="mr-2 text-sm text-[#6b6b6b]">Rs</span>
                        <input
                          type="number"
                          step="0.01"
                          value={data.compareAt}
                          onChange={(e) => onUpdateField(key, "compareAt", e.target.value)}
                          className="w-full text-sm text-[#1a1a1a] outline-none"
                        />
                        <Info className="h-4 w-4 shrink-0 text-[#6b6b6b]" />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        Unit price
                      </label>
                      <SelectField
                        value={data.unitPrice || "--"}
                        options={["--"]}
                        onChange={(value) => onUpdateField(key, "unitPrice", value)}
                      />
                    </div>
                  </div>

                  <label className="mt-4 flex items-center gap-2 text-sm text-[#1a1a1a]">
                    <input
                      type="checkbox"
                      checked={data.chargeTax}
                      onChange={() => onUpdateField(key, "chargeTax", !data.chargeTax)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    Charge tax on this variant
                  </label>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-3">
                    <StaticPill label="Cost" />
                    <StaticPill label="Profit" />
                    <StaticPill label="Margin" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-4">
                  <button
                    type="button"
                    onClick={() => onUpdateField(key, "additionalPricesOpen", true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    {data.compareAt ? `Compare-at Rs ${data.compareAt}` : "Compare-at"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateField(key, "additionalPricesOpen", true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Unit price
                  </button>
                  <TogglePill
                    label="Charge tax"
                    checked={data.chargeTax}
                    onToggle={() => onUpdateField(key, "chargeTax", !data.chargeTax)}
                  />
                  <button
                    type="button"
                    onClick={() => onUpdateField(key, "additionalPricesOpen", true)}
                    className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Cost per item
                  </button>
                </div>
              )}
            </div>

            {/* Inventory */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">Inventory</h2>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-[#4a4a4a]">
                    {data.inventoryTracked ? "Inventory tracked" : "Inventory not tracked"}
                    <Info className="h-3.5 w-3.5 text-[#8a8a8a]" />
                  </span>
                  <Toggle
                    checked={data.inventoryTracked}
                    onChange={() => onUpdateField(key, "inventoryTracked", !data.inventoryTracked)}
                  />
                </div>
              </div>

              {data.inventoryTracked && (
                <div className="mb-4 overflow-hidden rounded-lg border border-[#e3e3e3]">
                  <div className="flex items-center justify-between bg-[#fafafa] px-4 py-2.5 font-medium text-[#4a4a4a]">
                    <span>Location</span>
                    <span>Quantity</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-[15px] text-[#1a1a1a]">Shop location</span>
                    <input
                      type="number"
                      value={data.available}
                      onChange={(e) => onUpdateField(key, "available", e.target.value)}
                      className="w-24 rounded-lg border border-[#c9c9c9] px-3 py-1.5 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-[#e3e3e3] pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateField(key, "inventoryDetailsOpen", true)}
                    className="rounded-lg bg-[#eaeaea] px-3 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    SKU
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateField(key, "inventoryDetailsOpen", true)}
                    className="rounded-lg bg-[#eaeaea] px-3 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#dedede]"
                  >
                    Barcode
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Toggle SKU and barcode details"
                  aria-expanded={data.inventoryDetailsOpen}
                  onClick={() =>
                    onUpdateField(key, "inventoryDetailsOpen", !data.inventoryDetailsOpen)
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6b6b6b] hover:bg-[#f6f6f6]"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      data.inventoryDetailsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {data.inventoryDetailsOpen && (
                <div className="mt-4 rounded-xl border border-[#e3e3e3] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#1a1a1a]">More details</span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        SKU (Stock Keeping Unit)
                      </label>
                      <input
                        type="text"
                        value={data.sku}
                        onChange={(e) => onUpdateField(key, "sku", e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#c9c9c9] px-3 text-sm outline-none focus:border-[#1a1a1a]"
                      />
                    </div>

                    <div className="relative">
                      <label className="mb-1.5 block text-sm font-medium text-[#1a1a1a]">
                        Barcodes
                      </label>
                      <button
                        type="button"
                        onClick={() => onUpdateField(key, "barcodeOpen", !data.barcodeOpen)}
                        className="flex h-10 w-full items-center justify-between rounded-lg border border-[#c9c9c9] px-3 text-left focus:border-[#1a1a1a] focus:outline-none"
                      >
                        <span className="flex flex-wrap gap-1.5">
                          {(data.barcodes || []).filter(Boolean).map((barcode, index) => (
                            <span
                              key={`${barcode}-${index}`}
                              className="rounded-md bg-[#eaeaea] px-2 py-0.5 text-xs text-[#4a4a4a]"
                            >
                              {barcode}
                            </span>
                          ))}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 ${data.barcodeOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {data.barcodeOpen && (
                        <div className="absolute left-0 right-0 z-10 mt-2 rounded-xl border border-[#e3e3e3] bg-white p-3 shadow-lg">
                          <div className="space-y-2">
                            {(data.barcodes || []).map((barcode, index) => (
                              <div
                                key={index}
                                className="flex items-center rounded-xl border border-[#c9c9c9] bg-white focus-within:border-[#1a6ce0] focus-within:ring-1 focus-within:ring-[#1a6ce0]"
                              >
                                <span className="ml-3 text-sm text-[#6b6b6b]">#</span>
                                <input
                                  autoFocus={barcode === ""}
                                  value={barcode}
                                  onChange={(e) => {
                                    const nextBarcodes = [...data.barcodes];
                                    nextBarcodes[index] = e.target.value;
                                    onUpdateField(key, "barcodes", nextBarcodes);
                                    onUpdateField(key, "barcode", nextBarcodes.find(Boolean) || "");
                                  }}
                                  placeholder="Enter barcode"
                                  className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                                />
                                <span className="flex h-9 items-center border-l border-[#e3e3e3] px-3 text-sm text-[#4a4a4a]">
                                  Custom
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextBarcodes = data.barcodes.filter(
                                      (_, barcodeIndex) => barcodeIndex !== index
                                    );
                                    onUpdateField(key, "barcodes", nextBarcodes);
                                    onUpdateField(key, "barcode", nextBarcodes.find(Boolean) || "");
                                  }}
                                  aria-label="Delete barcode"
                                  className="flex h-9 w-10 items-center justify-center border-l border-[#e3e3e3] text-[#6b6b6b] hover:text-red-600"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateField(key, "barcodes", [...(data.barcodes || []), ""])
                              }
                              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
                            >
                              <Plus className="h-5 w-5" /> Add barcode
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateField(key, "barcodes", []);
                                onUpdateField(key, "barcode", "");
                              }}
                              className="rounded-lg px-2 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                            >
                              Clear all
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <input
                      id={`continue-selling-${key}`}
                      type="checkbox"
                      checked={data.sellOutOfStock}
                      onChange={(e) =>
                        onUpdateField(key, "sellOutOfStock", e.target.checked)
                      }
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <label htmlFor={`continue-selling-${key}`} className="text-sm text-[#1a1a1a]">
                      Continue selling when out of stock
                    </label>
                    <span className="rounded-md bg-[#eaeaea] px-2 py-0.5 text-xs text-[#6b6b6b]">
                      POS excluded
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Shipping */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">Shipping</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[#4a4a4a]">Physical product</span>
                  <Toggle
                    checked={data.physicalProduct}
                    onChange={() => onUpdateField(key, "physicalProduct", !data.physicalProduct)}
                  />
                </div>
              </div>

              {data.physicalProduct && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <div className="mb-1.5 flex items-center gap-1">
                      <label className="font-medium text-[#1a1a1a]">Package</label>
                      <Info className="h-3.5 w-3.5 text-[#8a8a8a]" />
                    </div>
                    <button className="flex w-full items-center gap-2 rounded-lg border border-[#c9c9c9] px-3 py-2 text-left text-[#1a1a1a] hover:bg-[#f6f6f6]">
                      <Package className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">
                        Store default • Sample box - 22 x 13.7 x 4.2 cm, 0 kg
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#6b6b6b]" />
                    </button>
                  </div>

                  <div className="w-full sm:w-40">
                    <label className="mb-1.5 block font-medium text-[#1a1a1a]">Product weight</label>
                    <div className="flex">
                      <input
                        type="number"
                        step="0.1"
                        value={data.weight}
                        onChange={(e) => onUpdateField(key, "weight", e.target.value)}
                        className="w-full rounded-l-lg border border-r-0 border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none"
                      />
                      <select
                        value={data.weightUnit}
                        onChange={(e) => onUpdateField(key, "weightUnit", e.target.value)}
                        className="cursor-pointer rounded-r-lg border border-[#c9c9c9] bg-white px-2.5 py-2 text-[#1a1a1a] hover:bg-[#f6f6f6] focus:outline-none"
                      >
                        <option value="kg">kg</option>
                        <option value="g">g</option>
                        <option value="lb">lb</option>
                        <option value="oz">oz</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e3e3e3] pt-4">
                <StaticPill label="Country of origin" />
                <StaticPill label="HS Code" />
              </div>
            </div>

            {/* Metafields */}
            <div className="rounded-xl border border-[#e3e3e3] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-[#1a1a1a]">Metafields</h2>
                <div className="flex items-center gap-3">
                  <button className="font-medium text-[#1a6ce0] hover:underline">View all</button>
                  <button className="rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] shadow-sm hover:bg-[#f6f6f6]">
                    Add definition
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {[
                  ["ageGroup", "Google: Age Group"],
                  ["condition", "Google: Condition"],
                  ["gender", "Google: Gender"],
                  ["mpn", "Google: MPN"],
                ].map(([field, label]) => (
                  <div key={field} className="flex items-center gap-4">
                    <label className="w-40 shrink-0 text-[#4a4a4a]">{label}</label>
                    <input
                      type="text"
                      value={data.metafields[field]}
                      onChange={(e) => onUpdateMetafield(key, field, e.target.value)}
                      className="w-full rounded-lg border border-[#c9c9c9] px-3 py-2 text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            onClick={onSave}
            disabled={isSaving}
            className="rounded-lg bg-[#1a1a1a] px-4 py-2 font-medium text-white hover:bg-[#333]"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function MediaSelectModal({
  files,
  selectedIds,
  onToggle,
  onUpload,
  onSearch,
  searchValue,
  sortValue,
  onSortChange,
  showSortMenu,
  onToggleSortMenu,
  onCloseSortMenu,
  viewMode,
  showViewMenu,
  onToggleViewMenu,
  onCloseViewMenu,
  onViewChange,
  onCancel,
  onDone,
}) {
  const SORT_OPTIONS = [
    { value: "date-newest", label: "Date added (newest first)" },
    { value: "date-oldest", label: "Date added (oldest first)" },
    { value: "name-az", label: "File name (A-Z)" },
    { value: "name-za", label: "File name (Z-A)" },
    { value: "size-smallest", label: "File size (smallest first)" },
    { value: "size-largest", label: "File size (largest first)" },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-10">
      <div className="flex max-h-[85vh] w-[min(1000px,92vw)] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e3e3e3] bg-[#fafafa] px-5 py-3.5">
          <h2 className="font-semibold text-[#1a1a1a]">Select file</h2>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#6b6b6b] hover:text-[#1a1a1a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Search + sort/view row */}
          <div className="mb-3 flex items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#c9c9c9] px-3 py-2 focus-within:border-[#1a1a1a] focus-within:ring-1 focus-within:ring-[#1a1a1a]">
              <Search className="h-4 w-4 text-[#8a8a8a]" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search files"
                className="w-full text-[#1a1a1a] placeholder:text-[#8a8a8a] focus:outline-none"
              />
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={onToggleSortMenu}
                className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] bg-white px-3 py-2 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
              >
                <ArrowUpDown className="h-4 w-4" />
                <span>Sort</span>
              </button>
              {showSortMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={onCloseSortMenu} />
                  <div className="absolute right-0 top-full z-20 mt-2 w-64 overflow-hidden rounded-xl border border-[#e3e3e3] bg-white py-2 shadow-xl">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onSortChange(opt.value);
                          onCloseSortMenu();
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-[#f6f6f6]"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            sortValue === opt.value
                              ? "border-[#1a1a1a]"
                              : "border-[#c9c9c9]"
                          }`}
                        >
                          {sortValue === opt.value && (
                            <span className="h-2 w-2 rounded-full bg-[#1a1a1a]" />
                          )}
                        </span>
                        <span
                          className={
                            sortValue === opt.value
                              ? "font-medium text-[#1a1a1a]"
                              : "text-[#1a1a1a]"
                          }
                        >
                          {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={onToggleViewMenu}
                className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] bg-white px-3 py-2 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
              >
                <LayoutGrid className="h-4 w-4" />
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {showViewMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={onCloseViewMenu} />
                  <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-xl border border-[#e3e3e3] bg-white py-1.5 shadow-xl">
                    {[
                      { value: "list", label: "List view", Icon: List },
                      { value: "grid", label: "Grid view", Icon: LayoutGrid },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onViewChange(opt.value);
                          onCloseViewMenu();
                        }}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left hover:bg-[#f6f6f6]"
                      >
                        <opt.Icon className="h-4 w-4 text-[#1a6ce0]" />
                        <span
                          className={`flex-1 ${
                            viewMode === opt.value
                              ? "font-medium text-[#1a6ce0]"
                              : "text-[#1a1a1a]"
                          }`}
                        >
                          {opt.label}
                        </span>
                        {viewMode === opt.value && (
                          <Check className="h-4 w-4 text-[#1a1a1a]" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Filter pills */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {["File type", "File size", "Used in", "Product"].map((f) => (
              <button
                key={f}
                className="flex items-center gap-1 rounded-full border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
              >
                <span>{f}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#6b6b6b]" />
              </button>
            ))}
          </div>

          {/* Drop zone */}
          <label className="mb-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#c9c9c9] bg-[#fafafa] py-8 hover:bg-[#f3f3f3]">
            <div className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] bg-white px-3 py-1.5 font-medium text-[#1a1a1a] shadow-sm">
              <Upload className="h-4 w-4" />
              <span>Add media</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#6b6b6b]" />
            </div>
            <p className="text-[#6b6b6b]">
              Drag and drop images, videos, 3D models, and files
            </p>
            <input
              type="file"
              className="hidden"
              multiple
              accept="image/*,video/*"
              onChange={onUpload}
            />
          </label>

          {/* Grid / List */}
          {files.length === 0 ? (
            <p className="py-10 text-center text-[#8a8a8a]">
              No files yet. Upload something to get started.
            </p>
          ) : viewMode === "list" ? (
            <div className="overflow-hidden rounded-lg border border-[#e3e3e3]">
              {files.map((f) => {
                const checked = selectedIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onToggle(f.id)}
                    className="flex w-full items-center gap-3 border-b border-[#e3e3e3] px-3 py-2 text-left last:border-b-0 hover:bg-[#fafafa]"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                          : "border-[#c9c9c9] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-[#e3e3e3] bg-[#fafafa]">
                      {f.isVideo ? (
                        <video src={f.url} className="h-full w-full object-cover" muted />
                      ) : (
                        <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <span className="flex-1 truncate text-[#1a1a1a]">{f.name}</span>
                    <span className="shrink-0 text-xs text-[#8a8a8a]">
                      {f.isVideo ? "MP4" : (f.name.split(".").pop() || "").toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5">
              {files.map((f) => {
                const checked = selectedIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onToggle(f.id)}
                    className="flex flex-col items-start gap-1 text-left"
                  >
                    <div
                      className={`relative aspect-square w-full overflow-hidden rounded-lg border bg-[#fafafa] ${
                        checked ? "border-[#1a1a1a] ring-2 ring-[#1a1a1a]" : "border-[#e3e3e3]"
                      }`}
                    >
                      {f.isVideo ? (
                        <video src={f.url} className="h-full w-full object-cover" muted />
                      ) : (
                        <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
                      )}
                      <span
                        className={`absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded border ${
                          checked
                            ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                            : "border-[#c9c9c9] bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                    </div>
                    <p className="w-full truncate text-[13px] text-[#1a1a1a]">
                      {f.name.length > 16 ? f.name.slice(0, 14) + "…" : f.name}
                    </p>
                    <p className="text-xs text-[#8a8a8a]">
                      {f.isVideo ? "MP4" : (f.name.split(".").pop() || "").toUpperCase()}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#e3e3e3] px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#c9c9c9] bg-white px-4 py-2 font-medium text-[#1a1a1a] hover:bg-[#f6f6f6]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDone}
            disabled={files.length === 0}
            className={`rounded-lg px-4 py-2 font-medium ${
              files.length === 0
                ? "cursor-not-allowed bg-[#e3e3e3] text-[#a8a8a8]"
                : "bg-[#1a1a1a] text-white hover:bg-[#333]"
            }`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Dropdown({ children, onClose, className = "" }) {
  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div
        className={`absolute left-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-[#e3e3e3] bg-white py-1 shadow-lg ${className}`}
      >
        {children}
      </div>
    </>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      className={`relative h-5 w-9 rounded-full transition-colors ${
        checked ? "bg-[#1a1a1a]" : "bg-[#c9c9c9]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
          checked ? "left-4" : "left-0.5"
        }`}
      />
    </button>
  );
}

function TogglePill({ label, checked, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]"
    >
      <span>{label}</span>
      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold">
        {checked ? "Yes" : "No"}
      </span>
    </button>
  );
}

function StaticPill({ label, withPlus }) {
  return (
    <button className="flex items-center gap-1.5 rounded-full bg-[#eaeaea] px-3 py-1.5 font-medium text-[#1a1a1a] hover:bg-[#dedede]">
      {withPlus && <Plus className="h-4 w-4" />}
      <span>{label}</span>
    </button>
  );
}

function SelectField({ value, options, onChange, placeholder }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none rounded-lg border border-[#c9c9c9] bg-white px-3 py-2 pr-8 text-[#1a1a1a] hover:bg-[#f6f6f6] focus:border-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-[#1a1a1a]"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b6b]" />
    </div>
  );
}