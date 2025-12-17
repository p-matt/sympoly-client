import { createContext, useContext, useState } from "react";

const TopNTradersContext = createContext();

export function TopNTradersProvider({ children }) {
    const [topNTraders, setTopNTraders] = useState(() => {
        const saved = localStorage.getItem("topNTraders");
        return saved ? parseInt(saved, 10) : 500;
    });

    const updateTopNTraders = (value) => {
        setTopNTraders(value);
        localStorage.setItem("topNTraders", value.toString());
    };

    return (
        <TopNTradersContext.Provider value={{ topNTraders, updateTopNTraders }}>
            {children}
        </TopNTradersContext.Provider>
    );
}

export function useTopNTraders() {
    const context = useContext(TopNTradersContext);
    if (!context) {
        throw new Error("useTopNTraders must be used within TopNTradersProvider");
    }
    return context;
}
