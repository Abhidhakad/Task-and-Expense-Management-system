import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const useApi = (url, options = {}) => {
  const { immediate = true, params = {} } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchData = useCallback(async (overrideParams = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(url, {
        params: { ...params, ...overrideParams },
      });
      setData(response.data.data);
      setPagination(response.data.pagination || null);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [immediate, fetchData]);

  return { data, loading, error, pagination, refetch: fetchData };
};

export default useApi;
