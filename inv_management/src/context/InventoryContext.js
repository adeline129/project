import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { api, getProducts, addProduct as apiAddProduct, updateStock as apiUpdateStock } from '../services/api';

const InventoryContext = createContext();

const initialState = {
  currentUser: '',
  userRole: '',
  isLoggedIn: false,
  products: [],
  loading: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload.username, userRole: action.payload.role, isLoggedIn: true };
    case 'LOGOUT':
      localStorage.removeItem('token');
      return initialState;
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_STOCK':
      return {
        ...state,
        products: state.products.map(p => p.id === parseInt(action.payload.id) ? action.payload : p)
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

export const InventoryProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const login = (user) => dispatch({ type: 'LOGIN', payload: user });
  const logout = () => dispatch({ type: 'LOGOUT' });
  const setLoading = (loading) => dispatch({ type: 'SET_LOADING', payload: loading });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await getProducts();
      dispatch({ type: 'SET_PRODUCTS', payload: response.data });
    } catch (err) {
      console.error('Load products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async (product) => {
    setLoading(true);
    try {
      await apiAddProduct(product);
      await loadProducts(); // Reload list
    } catch (err) {
      console.error('Add product error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (id, newStock) => {
    setLoading(true);
    try {
      await apiUpdateStock(id, newStock);
      await loadProducts(); // Reload list
    } catch (err) {
      console.error('Update stock error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.isLoggedIn) {
      loadProducts();
    }
  }, [state.isLoggedIn]);

  return (
    <InventoryContext.Provider value={{
      ...state,
      login,
      logout,
      addProduct,
      updateStock,
      loadProducts,
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);


