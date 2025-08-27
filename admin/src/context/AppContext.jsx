import { createContext } from "react";

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
  const calculateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    return age;
  };
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const currency = "$";
  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split("_");
    const month = months[parseInt(dateArray[1]) - 1];
    return `${dateArray[0]} ${month} ${dateArray[2]}`;
  };
  const value = { calculateAge, slotDateFormat, currency };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;
