import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default logged in for demo
  const [user, setUser] = useState({
    id: 'vet-1023',
    name: 'Dr. Arun Kumar',
    role: 'Lead Veterinarian',
    email: 'arun.kumar@vethealth.gov.in',
    phone: '+91 98765 10234',
    vetId: 'VET-MH-2026-1023',
    registrationNumber: 'MH-VET-88421',
    qualification: 'BVSc & AH',
    specialization: 'Large Animal Medicine',
    experienceYears: 8,
    clinicName: 'Nashik Veterinary Care Center',
    clinicAddress: 'Dindori Road, Nashik, Maharashtra',
    district: 'Nashik',
    availabilityStatus: 'AVAILABLE', // AVAILABLE, BUSY, ON_LEAVE, EMERGENCY_ONLY
    serviceRadiusKm: 25,
  });

  const login = (email, password) => {
    setIsAuthenticated(true);
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const updateStatus = (status) => {
    setUser((prev) => ({ ...prev, availabilityStatus: status }));
  };

  const updateProfile = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        logout,
        updateStatus,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
