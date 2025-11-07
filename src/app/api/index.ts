import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

const ToolsAPI = axios.create({
  baseURL: `http://localhost:3007/api`,
});

const requestHandler = async (
  request: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> => {
  return request;
};

const responseSuccessHandler = (response: AxiosResponse): AxiosResponse => {
  return response;
};

const responseFailedHandler = async (error: AxiosError): Promise<AxiosError> => {
  return Promise.reject(error);
};

ToolsAPI.interceptors.request.use(requestHandler);
ToolsAPI.interceptors.response.use(responseSuccessHandler, responseFailedHandler);

export default ToolsAPI;
