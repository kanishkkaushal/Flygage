import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { AirlineHero } from "../components/landing/AirlineHero";
import { ProblemSolutionBand } from "../components/landing/ProblemSolutionBand";
import { SuitcaseWalkthrough } from "../components/landing/SuitcaseWalkthrough";
import { ClosingBand } from "../components/landing/ClosingBand";

/**
 * Calm, spacious 4-section home page:
 * Hero -> Problem & Solution -> 3D Handoff Story -> Closing CTA (with links to dedicated pages).
 */
export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleHeavy = () => {
    navigate(user ? "/heavy/dashboard" : "/register?role=heavy");
  };

  const handleLite = () => {
    navigate(user ? "/lite/dashboard" : "/register?role=lite");
  };

  return (
    <div className="bg-[#F8F5ED] dark:bg-[#0A1324] text-[#101D35] dark:text-[#F8F5ED]">
      <AirlineHero onHeavy={handleHeavy} onLite={handleLite} />
      <ProblemSolutionBand />
      <SuitcaseWalkthrough />
      <ClosingBand onGetStarted={() => navigate("/register")} />
    </div>
  );
}
