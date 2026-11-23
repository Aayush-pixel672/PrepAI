import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import {
  login,
  register,
  logout,
  getMe,
  verifyOtp,
  resendOtp,
} from "../services/auth.api";
import { toast } from "react-toastify";
export const useAuth = () => {
  const context = useContext(AuthContext);
  const { user, setUser, loading, setLoading } = context;

  const handleLogin = async ({ email, password }) => {
    setLoading(true);

    try {
      const data = await login({ email, password });
      setUser(data.user);
      return true;
    } catch (err) {
      const message = err.response?.data?.message;
      if(message=== "Invalid credentials") {
        toast.error("Password is wrong");
      }else{
        toast.error(message || "Login failed. Please try again.");
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async ({ username, email, password }) => {
    setLoading(true);

    try {
      await register({ username, email, password });
      return true;
    } catch (err) {
      const message =
        err.response?.data?.message || "Registration failed. Please try again.";

      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async ({ email, otp }) => {
    setLoading(true);
    try {
      const data = await verifyOtp({ email, otp });
      setUser(data.user);
      return true;
    } catch (err) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async ({ email }) => {
    try {
      const data = await resendOtp({ email });
      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to resend OTP",
      };
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      const data = await logout();
      setUser(null);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const getAndSetUser = async () => {
      try {
        const data = await getMe();
        setUser(data.user);
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };

    getAndSetUser();
  }, []);

  return {
    user,
    loading,
    handleRegister,
    handleLogin,
    handleLogout,
    handleVerifyOtp,
    handleResendOtp,
  };
};
