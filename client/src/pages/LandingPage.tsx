import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { BoardingPassHero } from "../components/landing/BoardingPassHero";
import { SuitcaseWalkthrough } from "../components/landing/SuitcaseWalkthrough";
import { ManifestComparisonSlab } from "../components/landing/ManifestComparisonSlab";
import { FlightBoardSection } from "../components/landing/FlightBoardSection";
import { SavingsCalculator } from "../components/landing/SavingsCalculator";
import { SafetyProtocolSection } from "../components/landing/SafetyProtocolSection";

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLite = () => {
    navigate(user ? "/lite/dashboard" : "/register?role=lite");
  };

  const handleHeavy = () => {
    navigate(user ? "/heavy/dashboard" : "/register?role=heavy");
  };

  return (
    <div className="bg-[#f4f6f9] dark:bg-[#08111d] text-[#0d1b2a] dark:text-[#edf2f7]">
      {/* 1. Asymmetric editorial hero with boarding-pass stub */}
      <BoardingPassHero onLite={handleLite} onHeavy={handleHeavy} />

      {/* 2. Signature pinned 3D checked suitcase walkthrough */}
      <SuitcaseWalkthrough />

      {/* 3. Section transition (m-cover): dark manifest slab recedes beneath the departure board */}
      <div className="m-cover" id="economics">
        <div className="m-cover__under">
          <div className="m-cover__inner">
            <ManifestComparisonSlab />
          </div>
        </div>
        <div className="m-cover__over bg-[#f4f6f9] dark:bg-[#08111d]">
          <FlightBoardSection />
        </div>
      </div>

      {/* 4. Interactive weight split calculator */}
      <SavingsCalculator />

      {/* 5. Closing CTA & accordion safety protocol */}
      <SafetyProtocolSection onGetStarted={() => navigate("/register")} />
    </div>
  );
}
