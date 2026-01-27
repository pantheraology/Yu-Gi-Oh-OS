// DEPRECATED: Migrated to Firebase
// This file is kept to prevent build errors if lazy imports somehow resolve it, 
// but all active code should point to firebase.ts

export const supabase = new Proxy({}, {
  get: () => {
    throw new Error("Supabase has been removed. Use Firebase services instead.");
  }
});
