import {
  apiSlice,
  createCrudEndpoints,
  createCrudApi,
} from "../apiSlice.js";
import axiosInstance from "../server/axiosInstance.js";
import { handleRequest } from "../server/apiHandler.js";

/**
 * ⚡ RTK Query Endpoints for CMS
 */
export const cmsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    ...createCrudEndpoints(builder, {
      tag: "CMS",
      url: "/api/cms",
      singular: "cms",
      plural: "cms",
    }),

    getCmsBySection: builder.query({
      query: (sectionName) => ({
        url: `/api/cms/section/${encodeURIComponent(sectionName)}`,
        method: "GET",
      }),
      providesTags: (result, error, sectionName) => [{ type: "CMS", id: sectionName }],
    }),

    addOrUpdateCmsItem: builder.mutation({
      query: ({ id, itemData }) => ({
        url: `/api/cms/${id}/data`,
        method: "POST",
        data: itemData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "CMS", id }],
    }),

    deleteCmsItem: builder.mutation({
      query: ({ id, cmsId }) => ({
        url: `/api/cms/${id}/data/${cmsId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "CMS", id }],
    }),

    uploadCmsMedia: builder.mutation({
      query: (formData) => ({
        url: "/api/cms/upload",
        method: "POST",
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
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
  useUploadCmsMediaMutation,
} = cmsApi;

// Classic Axios API
const crud = createCrudApi("/api/cms");
export const getCmsListApi = crud.getAll;
export const getCmsByIdApi = crud.getById;
export const createCmsApi = crud.create;
export const updateCmsApi = crud.update;
export const deleteCmsApi = crud.delete;
export const bulkDeleteCmsApi = crud.bulkDelete;

export const getCmsBySectionNameApi = (sectionName) =>
  handleRequest(() =>
    axiosInstance.get(`/api/cms/section/${encodeURIComponent(sectionName)}`)
  );

export const addOrUpdateCmsItemApi = (id, itemData) =>
  handleRequest(() => axiosInstance.post(`/api/cms/${id}/data`, itemData));

export const deleteCmsItemApi = (id, cmsId) =>
  handleRequest(() => axiosInstance.delete(`/api/cms/${id}/data/${cmsId}`));

export const uploadCmsMediaApi = (formData) =>
  handleRequest(() =>
    axiosInstance.post("/api/cms/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  );

export default {
  getCmsList: getCmsListApi,
  getCmsById: getCmsByIdApi,
  getCmsBySectionName: getCmsBySectionNameApi,
  createCms: createCmsApi,
  updateCms: updateCmsApi,
  addOrUpdateCmsItem: addOrUpdateCmsItemApi,
  deleteCmsItem: deleteCmsItemApi,
  deleteCms: deleteCmsApi,
  bulkDeleteCms: bulkDeleteCmsApi,
  uploadCmsMedia: uploadCmsMediaApi,
  cmsApi,
};
