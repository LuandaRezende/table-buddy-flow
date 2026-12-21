import { useEffect, useState, useCallback, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  restaurantId: string | null;
  needsSetup: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, restaurantName: string, adminCode: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  setupRestaurant: (restaurantName: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);

  const fetchRestaurantId = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("restaurant_users")
      .select("restaurant_id")
      .eq("user_id", userId)
      .maybeSingle();
    
    if (data?.restaurant_id) {
      setRestaurantId(data.restaurant_id);
      setNeedsSetup(false);
    } else {
      setRestaurantId(null);
      setNeedsSetup(true);
    }
  }, []);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer to avoid potential deadlocks
          setTimeout(() => fetchRestaurantId(session.user.id), 0);
        } else {
          setRestaurantId(null);
          setNeedsSetup(false);
        }
        
        setLoading(false);
      }
    );

    // Then check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchRestaurantId(session.user.id);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchRestaurantId]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signUp = async (email: string, password: string, restaurantName: string, adminCode: string) => {
    const strongPassword = password.length >= 12 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password);
    if (!strongPassword) {
      return { error: new Error("A senha deve ter 12 ou mais caracteres, com letras maiúsculas e minúsculas, número e símbolo.") };
    }

    let data: { restaurantId: string } | null = null;
    let error: Error | null = null;
    try {
      const response = await supabase.functions.invoke("register-restaurant", {
        body: { email, password, restaurantName, adminCode },
      });
      data = response.data;
      error = response.error as Error | null;
    } catch {
      return { error: new Error("Não foi possível validar o código administrativo. Verifique se o serviço de cadastro está publicado e tente novamente.") };
    }
    if (error) {
      let message = error.message;
      const response = (error as Error & { context?: unknown }).context;
      if (response instanceof Response) {
        try {
          const body = await response.clone().json();
          if (typeof body.error === "string") message = body.error;
        } catch {
          // Keep the SDK error message when the function response is not JSON.
        }
      } else if (/fetch|network|edge function/i.test(message)) {
        message = "Não foi possível validar o código administrativo. Verifique se o serviço de cadastro está publicado e tente novamente.";
      }
      return { error: new Error(message) };
    }
    if (!data?.restaurantId) {
      return { error: new Error("Não foi possível validar o código administrativo. Tente novamente.") };
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) return { error: signInError as Error };

    setRestaurantId(data.restaurantId);
    setNeedsSetup(false);
    return { error: null };
  };

  const setupRestaurant = async (restaurantName: string): Promise<boolean> => {
    if (!user) return false;

    const trimmedName = restaurantName.trim();
    if (!trimmedName || trimmedName.length > 100) return false;

    // Create restaurant
    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const { data: restaurantData, error: restaurantError } = await supabase
      .from("restaurants")
      .insert({ name: trimmedName, slug: `${slug}-${Date.now()}` })
      .select()
      .single();

    if (restaurantError) {
      console.error("Error creating restaurant:", restaurantError);
      return false;
    }

    // Link user to restaurant as admin
    const { error: linkError } = await supabase
      .from("restaurant_users")
      .insert({
        restaurant_id: restaurantData.id,
        user_id: user.id,
        role: "admin",
      });

    if (linkError) {
      console.error("Error linking user to restaurant:", linkError);
      return false;
    }

    setRestaurantId(restaurantData.id);
    setNeedsSetup(false);
    return true;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setRestaurantId(null);
    setNeedsSetup(false);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, restaurantId, needsSetup, signIn, signUp, signOut, setupRestaurant }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

