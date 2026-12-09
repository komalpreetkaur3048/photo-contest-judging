import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import HomePage from "./pages/HomePage";
import ContestsPage from "./pages/ContestsPage";
import ContestDetailsPage from "./pages/ContestDetailsPage";
import ExplorePage from "./pages/ExplorePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ParticipantDashboardPage from "./pages/ParticipantDashboardPage";
import SubmitPage from "./pages/SubmitPage";
import MyEntriesPage from "./pages/MyEntriesPage";
import EditEntryPage from "./pages/EditEntryPage";
import JudgePage from "./pages/JudgePage";
import ScorePage from "./pages/ScorePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ResultPage from "./pages/ResultPage";

function App() {
    // Load initial user from localStorage if already logged in
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("currentUser"));
        } catch {
            return null;
        }
    });

    return (
        <BrowserRouter>
            <Navbar currentUser={currentUser} setCurrentUser={setCurrentUser} />

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/contests" element={<ContestsPage />} />
                <Route path="/contests/:id" element={<ContestDetailsPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route
                    path="/login"
                    element={<LoginPage setCurrentUser={setCurrentUser} />}
                />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/participant-dashboard"
                    element={<ParticipantDashboardPage currentUser={currentUser} />}
                />
                <Route
                    path="/submit"
                    element={<SubmitPage currentUser={currentUser} />}
                />
                <Route
                    path="/my-entries"
                    element={<MyEntriesPage currentUser={currentUser} />}
                />
                <Route
                    path="/edit-entry/:id"
                    element={<EditEntryPage currentUser={currentUser} />}
                />
                <Route
                    path="/judge"
                    element={<JudgePage currentUser={currentUser} />}
                />
                <Route
                    path="/score/:entryId"
                    element={<ScorePage currentUser={currentUser} />}
                />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/result/:id" element={<ResultPage />} />
            </Routes>

            <Footer />
        </BrowserRouter>
    );
}

export default App;
