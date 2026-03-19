"use client";

import { useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { MapPin, GraduationCap, ArrowRight } from "lucide-react";

const GEO_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

// FIPS code → state abbreviation
const FIPS_TO_STATE: Record<string, string> = {
  "01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT",
  "10":"DE","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN",
  "19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA",
  "26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV",
  "33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH",
  "40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN",
  "48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI",
  "56":"WY","11":"DC",
};

const STATE_NAMES: Record<string, string> = {
  AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",
  CO:"Colorado",CT:"Connecticut",DE:"Delaware",FL:"Florida",GA:"Georgia",
  HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",
  KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",
  MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",
  NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",
  NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",
  OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",
  SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",
  VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",
  DC:"Washington D.C.",
};

const SUPPORTED_COLLEGES: Record<string, { name: string }[]> = {
  DE: [{ name: "University of Delaware" }],
};

export default function CollegeMap() {
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const selectedColleges = selectedState ? (SUPPORTED_COLLEGES[selectedState] ?? []) : [];
  const selectedStateName = selectedState ? (STATE_NAMES[selectedState] ?? selectedState) : "";

  function getFill(stateAbbr: string) {
    if (stateAbbr === selectedState) return "#4338ca"; // indigo-700 selected
    if (SUPPORTED_COLLEGES[stateAbbr]) return "#818cf8"; // indigo-400 supported
    return "#e2e8f0"; // slate-200 default
  }

  function getHover(stateAbbr: string) {
    if (stateAbbr === selectedState) return "#4338ca";
    if (SUPPORTED_COLLEGES[stateAbbr]) return "#6366f1"; // indigo-500 hover
    return "#cbd5e1"; // slate-300 hover
  }

  return (
    <section className="py-24 px-4 bg-white">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">
            Find Your College
          </h2>
          <p className="text-lg text-slate-500 font-bold">
            Click a state to see supported colleges.{" "}
            <span className="text-indigo-500 font-extrabold">Highlighted states</span> have colleges available now.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Map */}
          <div className="flex-1 w-full min-w-0 bg-slate-50 rounded-[2rem] border-4 border-slate-100 overflow-hidden">
            <ComposableMap
              projection="geoAlbersUsa"
              style={{ width: "100%", height: "auto" }}
            >
              <Geographies geography={GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => {
                    const fips = geo.id as string;
                    const abbr = FIPS_TO_STATE[fips] ?? "";
                    const fill = getFill(abbr);
                    const hover = getHover(abbr);
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        onClick={() =>
                          abbr && setSelectedState(abbr === selectedState ? null : abbr)
                        }
                        style={{
                          default: { fill, stroke: "#fff", strokeWidth: 1, outline: "none" },
                          hover:   { fill: hover, stroke: "#fff", strokeWidth: 1, outline: "none", cursor: "pointer" },
                          pressed: { fill: "#4338ca", stroke: "#fff", strokeWidth: 1, outline: "none" },
                        }}
                      />
                    );
                  })
                }
              </Geographies>
            </ComposableMap>

            {/* Legend */}
            <div className="flex items-center gap-6 justify-center pb-6 flex-wrap">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                <div className="w-4 h-4 rounded-md bg-indigo-400" />
                Colleges available
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                <div className="w-4 h-4 rounded-md bg-slate-200" />
                Coming soon
              </div>
            </div>
          </div>

          {/* Side panel */}
          <div className="lg:w-80 w-full shrink-0">
            <div className="bg-slate-50 rounded-[2rem] p-8 border-4 border-slate-100 min-h-[280px] flex flex-col">
              {!selectedState ? (
                <div className="flex flex-col items-center justify-center flex-1 text-center gap-4 py-8">
                  <MapPin className="w-12 h-12 text-slate-300" strokeWidth={2} />
                  <p className="text-slate-400 font-bold text-lg">
                    Select a state to see available colleges
                  </p>
                </div>
              ) : selectedColleges.length > 0 ? (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-primary" strokeWidth={3} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-primary">Available</p>
                      <h3 className="font-black text-slate-800 text-lg leading-tight">{selectedStateName}</h3>
                    </div>
                  </div>
                  <div className="space-y-3 flex-1">
                    {selectedColleges.map((college, i) => (
                      <div key={i} className="bg-white rounded-2xl p-4 border-2 border-indigo-100 flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                          <GraduationCap className="w-5 h-5 text-indigo-600" strokeWidth={3} />
                        </div>
                        <span className="font-bold text-slate-700">{college.name}</span>
                      </div>
                    ))}
                  </div>
                  <a
                    href={`${process.env.NEXT_PUBLIC_APP_URL}/register`}
                    className="mt-6 inline-flex items-center justify-center gap-2 w-full h-12 bg-primary text-white rounded-2xl font-black uppercase text-sm tracking-wider hover:bg-primary/90 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/20"
                  >
                    Get Started <ArrowRight className="w-4 h-4" strokeWidth={3} />
                  </a>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-slate-400" strokeWidth={3} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">Not yet available</p>
                      <h3 className="font-black text-slate-800 text-lg leading-tight">{selectedStateName}</h3>
                    </div>
                  </div>
                  <p className="text-slate-500 font-bold leading-relaxed flex-1">
                    No colleges in {selectedStateName} are on Equivly yet. Request yours and we will notify you when it is added.
                  </p>
                  <a
                    href="#request"
                    className="mt-6 inline-flex items-center justify-center gap-2 w-full h-12 bg-slate-800 text-white rounded-2xl font-black uppercase text-sm tracking-wider hover:bg-slate-700 transition-all hover:-translate-y-0.5"
                  >
                    Request a College <ArrowRight className="w-4 h-4" strokeWidth={3} />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
