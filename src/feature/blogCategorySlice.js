import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  createEntitySlice,
  normalizeCreator,
  normalizeVendor,
  getActiveVendorMobile,
  filterByVendor,
  matchesVendor,
} from "./sliceHelper.js";
import {
  getBlogCategoriesApi,
  getBlogCategoryByIdApi,
  createBlogCategoryApi,
  updateBlogCategoryApi,
  deleteBlogCategoryApi,
  bulkDeleteBlogCategoriesApi,
  blogCategoryApi,
  useGetBlogCategoriesQuery,
  useLazyGetBlogCategoriesQuery,
  useGetBlogCategoryByIdQuery,
  useCreateBlogCategoryMutation,
  useUpdateBlogCategoryMutation,
  useDeleteBlogCategoryMutation,
  useBulkDeleteBlogCategoriesMutation,
} from "../api/endpoints/blogCategoryApi.js";

export {
  blogCategoryApi,
  useGetBlogCategoriesQuery,
  useLazyGetBlogCategoriesQuery,
  useGetBlogCategoryByIdQuery,
  useCreateBlogCategoryMutation,
  useUpdateBlogCategoryMutation,
  useDeleteBlogCategoryMutation,
  useBulkDeleteBlogCategoriesMutation,
};

export const normalizeBlogCategory = (c) => {
  if (!c || typeof c !== "object") return c;
  const rawMongoId = c._id?.$oid || (typeof c._id === "string" ? c._id : c._id ? String(c._id) : "");
  const mongoId = rawMongoId && rawMongoId !== "[object Object]" ? rawMongoId : "";
  const customId = c.id || (c._id?.$oid ? c._id.$oid : c._id) || "";
  const id = customId || mongoId || "";
  const categoryName = c.categoryName || c.name || "";
  const count = Number(c.count ?? c.articlesCount ?? 0);
  const createdby = normalizeCreator(c.createdBy, c.createdby);
  const vendorBy = normalizeVendor(c.vendorBy, c.VendorBy);

  return {
    ...c,
    _id: mongoId || id,
    mongoId: mongoId || id,
    id,
    customId: customId || id,
    categoryName,
    name: categoryName,
    count,
    articlesCount: count,
    badge: String(count),
    views: count > 0 ? `${(count * 1.2).toFixed(1)}k` : "0",
    icon: c.icon || "Folder",
    iconName: c.iconName || c.icon || "Folder",
    createdby,
    createdBy: createdby,
    vendorBy,
    VendorBy: vendorBy,
    vendorMobile: vendorBy?.mobile || c.vendorMobile || "",
    creatorMobile: createdby?.mobile || c.creatorMobile || "",
    isActive: Boolean(c.isActive ?? true),
    isDeleted: Boolean(c.isDeleted ?? false),
  };
};

export const fetchAllBlogCategories = createAsyncThunk(
  "blogCategories/fetchAllBlogCategories",
  async (params = {}, { rejectWithValue }) => {
    try {
      const vendorMobile = getActiveVendorMobile();
      const queryParams = { isDeleted: false, limit: "all", ...(params || {}) };
      if (vendorMobile && !queryParams.mobile) {
        queryParams.mobile = vendorMobile;
        queryParams.vendorMobile = vendorMobile;
      }
      const res = await getBlogCategoriesApi(queryParams);
      const raw = res?.data !== undefined ? res.data : res;
      const list = raw?.categories || (Array.isArray(raw?.data) ? raw.data : (Array.isArray(raw) ? raw : []));
      const normalized = list.map(normalizeBlogCategory);
      try {
        localStorage.setItem("cachedBlogCategories", JSON.stringify(normalized));
      } catch {}
      return normalized;
    } catch (err) {
      return rejectWithValue(err?.message || "Failed to load blog categories");
    }
  }
);

const entity = createEntitySlice({
  name: "blogCategories",
  itemKey: "categories",
  singular: "blogCategory",
  plural: "blogCategories",
  api: {
    getAll: getBlogCategoriesApi,
    getById: getBlogCategoryByIdApi,
    create: createBlogCategoryApi,
    update: updateBlogCategoryApi,
    delete: deleteBlogCategoryApi,
    bulkDelete: bulkDeleteBlogCategoriesApi,
  },
  normalizer: normalizeBlogCategory,
  initialState: {
    allCategories: [],
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAllBlogCategories.fulfilled, (state, action) => {
      state.allCategories = action.payload;
    });
  },
});

export const {
  fetchBlogCategories,
  fetchBlogCategoryById,
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  bulkDeleteBlogCategories,
} = entity.thunks;

export const {
  clearBlogCategoryError,
  setCurrentBlogCategory,
  setBlogCategoriesDirectly,
} = entity.actions;

export const {
  selectCategories: selectBlogCategories,
  selectCategoriesLoading: selectBlogCategoriesLoading,
  selectCategoriesError: selectBlogCategoriesError,
  selectCategoriesTotal: selectBlogCategoriesTotal,
  selectCategoriesPage: selectBlogCategoriesPage,
  selectCategoriesLimit: selectBlogCategoriesLimit,
  selectCategoriesTotalPages: selectBlogCategoriesTotalPages,
  selectCategoriesPagination: selectBlogCategoriesPagination,
  selectCurrentBlogCategory,
} = entity.selectors;

export const selectAllBlogCategories = (state) =>
  state.blogCategories?.allCategories?.length
    ? state.blogCategories.allCategories
    : state.blogCategories?.categories || [];

export const blogCategorySlice = entity.slice;

export const useBlogCategories = () => {
  const base = entity.useHook();
  const dispatch = useDispatch();
  const rawAllCategories = useSelector(selectAllBlogCategories);
  const vendorMobile = getActiveVendorMobile();
  const allCategories = React.useMemo(() => {
    if (!vendorMobile) return rawAllCategories;
    return filterByVendor(rawAllCategories, vendorMobile);
  }, [rawAllCategories, vendorMobile]);

  const getAllBlogCategories = React.useCallback(
    (params = {}) => {
      const vMobile = getActiveVendorMobile();
      const payload = { isDeleted: false, limit: "all", ...(params || {}) };
      if (vMobile && !payload.mobile) {
        payload.mobile = vMobile;
        payload.vendorMobile = vMobile;
      }
      return dispatch(fetchAllBlogCategories(payload));
    },
    [dispatch]
  );
  return {
    ...base,
    allCategories,
    getAllBlogCategories,
    fetchAllBlogCategories: getAllBlogCategories,
  };
};

export { getActiveVendorMobile, filterByVendor, matchesVendor };

export default entity.reducer;
