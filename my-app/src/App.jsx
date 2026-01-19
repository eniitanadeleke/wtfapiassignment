import React, { useReducer, useEffect, useCallback } from "react";
import SelectField from "./components/select.jsx";
import listOfGenreOption from "./store/genre.json";
import listOfMoodOption from "./store/mood.json";

/* ---------------- INITIAL STATE ---------------- */
const initialState = {
  genre: "",
  mood: "",
  level: "",
  aiResponses: [],
  loading: false,
  error: "",
};

/* ---------------- REDUCER ---------------- */
function reducer(state, action) {
  switch (action.type) {
    case "SET_GENRE":
      return { ...state, genre: action.payload };

    case "SET_MOOD":
      return { ...state, mood: action.payload };

    case "SET_LEVEL":
      return { ...state, level: action.payload };

    case "RESET_MOOD":
      return { ...state, mood: "" };

    case "FETCH_START":
      return { ...state, loading: true, error: "" };

    case "FETCH_SUCCESS":
      return {
        ...state,
        loading: false,
        aiResponses: [...state.aiResponses, action.payload],
      };

    case "FETCH_ERROR":
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
}

/* ---------------- APP COMPONENT ---------------- */
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const availableMoodBasedOnGenre = listOfMoodOption[state.genre] || [];

  /* Reset mood when genre changes */
  useEffect(() => {
    if (state.genre) {
      dispatch({ type: "RESET_MOOD" });
    }
  }, [state.genre]);

  /* Fetch recommendation FROM LOCAL SERVER */
  const fetchRecommendations = useCallback(async () => {
    if (!state.genre || !state.mood || !state.level) return;

    dispatch({ type: "FETCH_START" });

    try {
      const response = await fetch("http://localhost:5000/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          genre: state.genre,
          mood: state.mood,
          level: state.level,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Server error");
      }

      dispatch({ type: "FETCH_SUCCESS", payload: data.text });
    } catch (error) {
      dispatch({ type: "FETCH_ERROR", payload: error.message });
    }
  }, [state.genre, state.mood, state.level]);

  /* ---------------- UI ---------------- */
  return (
    <section>
      <SelectField
        placeholder="Please select a genre"
        id="genre"
        options={listOfGenreOption}
        value={state.genre}
        onSelect={(value) =>
          dispatch({ type: "SET_GENRE", payload: value })
        }
      />

      <SelectField
        placeholder="Please select a mood"
        id="mood"
        options={availableMoodBasedOnGenre}
        value={state.mood}
        onSelect={(value) =>
          dispatch({ type: "SET_MOOD", payload: value })
        }
      />

      <SelectField
        placeholder="Please select a level"
        id="level"
        options={["Beginner", "Intermediate", "Expert"]}
        value={state.level}
        onSelect={(value) =>
          dispatch({ type: "SET_LEVEL", payload: value })
        }
      />

      <button onClick={fetchRecommendations} disabled={state.loading}>
        {state.loading ? "Getting recommendations..." : "Get Recommendation"}
      </button>

      {state.error && <p style={{ color: "red" }}>{state.error}</p>}

      <br />
      <br />

      {state.aiResponses.map((recommendation, index) => (
        <details key={index}>
          <summary>Recommendation {index + 1}</summary>
          <p>{recommendation}</p>
        </details>
      ))}
    </section>
  );
}
