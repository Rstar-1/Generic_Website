import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { createEntitySlice, normalizeCreator, normalizeVendor } from "./sliceHelper.js";
import {
  getCmsListApi,
  getCmsByIdApi,
  getCmsBySectionNameApi,
  createCmsApi,
  updateCmsApi,
  addOrUpdateCmsItemApi,
  deleteCmsItemApi,
  deleteCmsApi,
  bulkDeleteCmsApi,
  cmsApi,
  useGetCmsQuery,
  useLazyGetCmsQuery,
  useGetCmsByIdQuery,
  useGetCmsBySectionQuery,
  useLazyGetCmsBySectionQuery,
  useCreateCmsMutation,
  useUpdateCmsMutation,
  useDeleteCmsMutation,
  useBulkDeleteCmsMutation,
  useAddOrUpdateCmsItemMutation,
  useDeleteCmsItemMutation,
} from "../api/endpoints/cmsApi.js";

export {
  cmsApi,
  useGetCmsQuery,
  useLazyGetCmsQuery,
  useGetCmsByIdQuery,
  useGetCmsBySectionQuery,
  useLazyGetCmsBySectionQuery,
  useCreateCmsMutation,
  useUpdateCmsMutation,
  useDeleteCmsMutation,
  useBulkDeleteCmsMutation,
  useAddOrUpdateCmsItemMutation,
  useDeleteCmsItemMutation,
};

/* ================= NORMALIZE CMS SECTION ================= */
export const normalizeCms = (c) => {
  if (!c || typeof c !== "object") return c;
  const id = c.id || (c._id?.$oid ? c._id.$oid : c._id) || "";
  const sectionName = c.sectionName || c.title || "";
  const createdby = normalizeCreator(c.createdBy, c.createdby);
  const vendorBy = normalizeVendor(c.vendorBy, c.VendorBy);

  const cmsData = Array.isArray(c.cmsData) ? c.cmsData : [];
  const itemsCount = cmsData.length;
  const itemsCountLabel = `${itemsCount} item${itemsCount === 1 ? "" : "s"}`;

  const firstImageItem = cmsData.find(
    (item) => item.type === "image" && item.image?.url
  );
  const bannerImage = firstImageItem ? firstImageItem.image.url : c.image || "";

  return {
    ...c,
    _id: c._id || id,
    id,
    sectionName,
    title: sectionName,
    name: sectionName,
    slug:
      c.slug ||
      sectionName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
      id.toLowerCase(),
    sectionArea: c.sectionArea || sectionName || "General",
    cmsData,
    itemsCount,
    itemsCountLabel,
    image: bannerImage,
    avatar: bannerImage,
    createdby,
    createdBy: createdby,
    vendorBy,
    VendorBy: vendorBy,
    author: createdby?.fullname || createdby?.name || "Admin",
    revision:
      c.revision ||
      (c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : "v1.0"),
    isActive: c.isActive !== undefined ? Boolean(c.isActive) : true,
    status: c.isActive === false ? "Inactive" : "Active",
    isDeleted: Boolean(c.isDeleted),
    createdAt: c.createdAt?.$date || c.createdAt || new Date().toISOString(),
    updatedAt: c.updatedAt?.$date || c.updatedAt || new Date().toISOString(),
  };
};

/* ================= EXTRA ASYNC THUNKS ================= */
export const fetchCmsBySection = createAsyncThunk(
  "cms/fetchCmsBySection",
  async (sectionName, { rejectWithValue }) => {
    try {
      const res = await getCmsBySectionNameApi(sectionName);
      return normalizeCms(res?.data !== undefined ? res.data : res);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to fetch CMS section");
    }
  }
);

export const addOrUpdateCmsItem = createAsyncThunk(
  "cms/addOrUpdateCmsItem",
  async ({ id, itemData }, { rejectWithValue }) => {
    try {
      const res = await addOrUpdateCmsItemApi(id, itemData);
      return normalizeCms(res?.data !== undefined ? res.data : res);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to save CMS item");
    }
  }
);

export const deleteCmsItem = createAsyncThunk(
  "cms/deleteCmsItem",
  async ({ id, cmsId }, { rejectWithValue }) => {
    try {
      const res = await deleteCmsItemApi(id, cmsId);
      return normalizeCms(res?.data !== undefined ? res.data : res);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to delete CMS item");
    }
  }
);

/* ================= ENTITY SLICE ================= */
const entity = createEntitySlice({
  name: "cms",
  itemKey: "sections",
  singular: "cms",
  plural: "cmsList",
  api: {
    getAll: getCmsListApi,
    getById: getCmsByIdApi,
    create: createCmsApi,
    update: updateCmsApi,
    delete: deleteCmsApi,
    bulkDelete: bulkDeleteCmsApi,
  },
  normalizer: normalizeCms,
  initialState: {
    selectedSection: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCmsBySection.fulfilled, (state, action) => {
        state.selectedSection = action.payload;
      })
      .addCase(addOrUpdateCmsItem.fulfilled, (state, action) => {
        const index = state.sections.findIndex(
          (s) => s.id === action.payload.id || s._id === action.payload._id
        );
        if (index !== -1) {
          state.sections[index] = action.payload;
        }
      })
      .addCase(deleteCmsItem.fulfilled, (state, action) => {
        const index = state.sections.findIndex(
          (s) => s.id === action.payload.id || s._id === action.payload._id
        );
        if (index !== -1) {
          state.sections[index] = action.payload;
        }
      });
  },
  customHookMethods: {
    fetchCmsBySection,
    addOrUpdateCmsItem,
    deleteCmsItem,
  },
});

export const {
  fetchItems: fetchCmsList,
  fetchItemById: fetchCmsById,
  createItem: createCms,
  updateItem: updateCms,
  deleteItem: deleteCms,
  bulkDeleteItems: bulkDeleteCms,
} = entity.thunks;

export const {
  clearError: clearCmsError,
  setSelected: setSelectedSection,
  resetState: resetCmsState,
} = entity.actions;

export const {
  selectItems: selectCmsSections,
  selectLoading: selectCmsLoading,
  selectError: selectCmsError,
  selectTotal: selectCmsTotal,
  selectPage: selectCmsPage,
  selectLimit: selectCmsLimit,
  selectTotalPages: selectCmsTotalPages,
  selectPagination: selectCmsPagination,
} = entity.selectors;

export const selectSelectedCmsSection = (state) => state.cms?.selectedSection ?? null;

export const cmsSlice = entity.slice;
export const useCms = entity.useHook;
export default entity.reducer;
