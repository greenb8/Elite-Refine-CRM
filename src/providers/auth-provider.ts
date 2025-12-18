import { AuthProvider } from "@refinedev/core";
import { createClient } from "@/utils/supabase/client";

export const authProvider: AuthProvider = {
  login: async ({ email, password }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: {
          name: "LoginError",
          message: error.message,
        },
      };
    }

    return {
      success: true,
      redirectTo: "/",
    };
  },

  register: async ({ email, password, fullName }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      return {
        success: false,
        error: {
          name: "RegisterError",
          message: error.message,
        },
      };
    }

    return {
      success: true,
      redirectTo: "/login",
    };
  },

  logout: async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: {
          name: "LogoutError",
          message: error.message,
        },
      };
    }

    return {
      success: true,
      redirectTo: "/login",
    };
  },

  forgotPassword: async ({ email }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      return {
        success: false,
        error: {
          name: "ForgotPasswordError",
          message: error.message,
        },
      };
    }

    return {
      success: true,
    };
  },

  check: async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();

    if (data?.session) {
      return {
        authenticated: true,
      };
    }

    return {
      authenticated: false,
      redirectTo: "/login",
    };
  },

  getPermissions: async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();

    if (data?.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      return profile?.role || "user";
    }

    return null;
  },

  getIdentity: async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();

    if (data?.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      return {
        id: data.user.id,
        email: data.user.email,
        name: profile?.full_name || data.user.email,
        avatar: profile?.avatar_url,
      };
    }

    return null;
  },

  onError: async (error) => {
    if (error?.status === 401 || error?.status === 403) {
      return {
        logout: true,
        redirectTo: "/login",
      };
    }

    return { error };
  },
};
