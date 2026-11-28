import { getSeoListApi } from "../api/seoApi";

export const DEFAULT_SITE_INFO = {
  name: "Ashmita Vinyls",
  description: "",
  url: "https://ashmitavinyls.com",
  image: "Banner.jpg",
  phone: "+91 9873198731",
  email: "info@ashmitavinyls.com",
  address: {
    streetAddress:
      "C 304, 3rd Floor, Eastern Business District, L.B.S Marg Road, Bhandup West",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400078",
    addressCountry: "IN",
    fullAddress:
      "Ashmita Enterprises, C 304, 3rd Floor, Eastern Business District, Bhandup West, Mumbai, Maharashtra 400078, India",
  },
  geo: {
    latitude: 19.1485,
    longitude: 72.9367,
  },
};

export const SITE_NAME = DEFAULT_SITE_INFO.name;
export const SITE_URL = DEFAULT_SITE_INFO.url.replace(/\/+$/, "");
export const DEFAULT_IMAGE = DEFAULT_SITE_INFO.image;
export const siteInfo = DEFAULT_SITE_INFO;
export const aeoFAQs = [];

let apiSeoList = [];
let apiSeoMap = {};
let seoPromise = null;

export const normalizeSeoItem = (doc) => {
  if (!doc || typeof doc !== "object") return doc;
  const id = doc.id || (doc._id?.$oid ? doc._id.$oid : doc._id) || "";
  const name = doc.name || "";
  const page = (doc.page || name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = doc.path || "";
  const title = doc.title || "";
  const description = doc.description || "";
  const keywords = doc.keywords || "";
  const image = doc.image || "";
  const type = doc.type ? String(doc.type).toLowerCase() : "website";
  const noindex = Boolean(doc.noindex);
  const breadcrumbs = Array.isArray(doc.breadcrumbs) ? doc.breadcrumbs : [];
  const isActive = doc.isActive !== false;
  const isDeleted = Boolean(doc.isDeleted);

  return {
    ...doc,
    id,
    _id: doc._id || id,
    name,
    page,
    path,
    title,
    description,
    keywords,
    image,
    type,
    noindex,
    breadcrumbs,
    isActive,
    isDeleted,
  };
};

export const setApiSeoList = (list) => {
  if (!Array.isArray(list)) return;
  apiSeoList = list
    .map(normalizeSeoItem)
    .filter((s) => s && s.isActive && !s.isDeleted);

  apiSeoMap = {};
  for (const s of apiSeoList) {
    if (s.page) apiSeoMap[s.page] = s;
    if (s.path) {
      const clean = s.path.toLowerCase().replace(/\/+$/, "") || "/";
      apiSeoMap[clean] = s;
    }
    if (s.name) {
      const keyName = s.name.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (keyName && !apiSeoMap[keyName]) apiSeoMap[keyName] = s;
    }
  }
};

export const getApiSeoList = () => apiSeoList;

export const fetchSeoDataOnce = async () => {
  if (apiSeoList.length > 0) return apiSeoList;
  if (!seoPromise) {
    seoPromise = getSeoListApi()
      .then((res) => {
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.seos)
          ? res.data.seos
          : (res?.seos || []);
        if (Array.isArray(list) && list.length > 0) {
          setApiSeoList(list);
          return apiSeoList;
        }
        return [];
      })
      .catch((err) => {
        console.warn("Failed fetching SEO list from API:", err?.message || err);
        return [];
      });
  }
  return seoPromise;
};

export const getUrl = (path = "/") => {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

export const getImageUrl = (image) =>
  image ? getUrl(image) : getUrl(DEFAULT_IMAGE);

export const getPageSeo = (identifier = "") => {
  const norm = String(identifier)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const clean = String(identifier).startsWith("/")
    ? identifier.toLowerCase().replace(/\/+$/, "") || "/"
    : `/${identifier}`.toLowerCase().replace(/\/+$/, "") || "/";

  // Check API SEO map populated from getSeoListApi
  if (norm && apiSeoMap[norm]) return apiSeoMap[norm];
  if (apiSeoMap[clean]) return apiSeoMap[clean];

  if (clean.startsWith("/product/")) {
    const match = apiSeoMap.productdetail || apiSeoMap["/product"];
    if (match) return match;
  }
  if (clean.startsWith("/blog/")) {
    const match = apiSeoMap.blogdetail || apiSeoMap["/blog"];
    if (match) return match;
  }
  if (clean.startsWith("/supplier/")) {
    const match = apiSeoMap.supplier || apiSeoMap["/supplier"];
    if (match) return match;
  }

  const apiFound = apiSeoList.find(
    (p) =>
      p.path?.toLowerCase() === clean ||
      String(p.path).replace(/[^a-z0-9]/g, "") === norm
  );
  if (apiFound) return apiFound;

  return {};
};

export const pageSeoData = apiSeoMap;

const seoConfig = {
  get siteName() {
    return apiSeoMap.home?.title?.split("|").pop()?.trim() || SITE_NAME;
  },
  siteUrl: SITE_URL,
  get defaultTitle() {
    return apiSeoMap.home?.title || SITE_NAME;
  },
  get defaultDescription() {
    return apiSeoMap.home?.description || "";
  },
  get defaultKeywords() {
    return apiSeoMap.home?.keywords || "";
  },
  get defaultImage() {
    return apiSeoMap.home?.image || DEFAULT_IMAGE;
  },
  language: "en_IN",
  siteInfo: DEFAULT_SITE_INFO,
  get pages() {
    return apiSeoMap;
  },
  faqs: aeoFAQs,
};

export { seoConfig };
export default seoConfig;
