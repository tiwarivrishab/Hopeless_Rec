import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

const AVATARS = ["🦖", "🐱", "🤖"];

const emptyLeaderboard = [];

function App() {
  const [page, setPage] = useState("home");

  // =========================
  // PROFILE
  // =========================

  const [username, setUsername] = useState(
    () => localStorage.getItem("dinoUsername") || ""
  );

  const [selectedAvatar, setSelectedAvatar] = useState(
    () => localStorage.getItem("dinoAvatar") || ""
  );

  // =========================
  // LEADERBOARD
  // =========================

  const [leaderboard, setLeaderboard] = useState(() => {
    const saved = localStorage.getItem("dinoUserLeaderboard");

    if (!saved) {
      return emptyLeaderboard;
    }

    try {
      return JSON.parse(saved);
    } catch {
      return emptyLeaderboard;
    }
  });

  // =========================
  // GAME STATE
  // =========================

  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);

  const [bestScore, setBestScore] = useState(
    () => Number(localStorage.getItem("dinoBestScore")) || 0
  );

  const [gameOver, setGameOver] = useState(false);
  const [isJumping, setIsJumping] = useState(false);

  const [obstaclePosition, setObstaclePosition] = useState(100);
  const [coinPosition, setCoinPosition] = useState(135);

  const [obstacleType, setObstacleType] = useState("cactus");

  const [stage, setStage] = useState(1);

  const [lightning, setLightning] = useState(false);
  const [thunderText, setThunderText] = useState(false);

  // =========================
  // GAME REFS
  // =========================

  const gameRunningRef = useRef(false);

  const animationRef = useRef(null);

  const jumpTimeoutRef = useRef(null);

  const scoreRef = useRef(0);
  const isJumpingRef = useRef(false);

  const obstaclePositionRef = useRef(100);
  const coinPositionRef = useRef(135);

  const obstaclePassedRef = useRef(false);
  const coinCollectedRef = useRef(false);

  const stageRef = useRef(1);

  // =========================
  // PROFILE
  // =========================

  const getInitialAvatar = () => {
    if (!username.trim()) {
      return "?";
    }

    return username.trim().charAt(0).toUpperCase();
  };

  const saveProfile = () => {
    const trimmedName = username.trim();

    if (!trimmedName) {
      alert("Please enter a username.");
      return;
    }

    localStorage.setItem("dinoUsername", trimmedName);

    if (selectedAvatar) {
      localStorage.setItem(
        "dinoAvatar",
        selectedAvatar
      );
    } else {
      localStorage.removeItem("dinoAvatar");
    }

    setUsername(trimmedName);

    alert("Good JOB! Move on to the Main Page!!");
  };

  // =========================
  // LEADERBOARD
  // =========================

  const saveScore = useCallback(
    (finalScore) => {
      if (!username.trim() || finalScore <= 0) {
        return;
      }

      const newEntry = {
        username: username.trim(),
        score: finalScore,
      };

      const updatedLeaderboard = [
        ...leaderboard,
        newEntry,
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

      setLeaderboard(updatedLeaderboard);

      localStorage.setItem(
        "dinoUserLeaderboard",
        JSON.stringify(updatedLeaderboard)
      );

      if (finalScore > bestScore) {
        setBestScore(finalScore);

        localStorage.setItem(
          "dinoBestScore",
          String(finalScore)
        );
      }
    },
    [leaderboard, username, bestScore]
  );

  // =========================
  // JUMP
  // =========================

  const jump = useCallback(() => {
    if (
      !gameRunningRef.current ||
      isJumpingRef.current ||
      gameOver
    ) {
      return;
    }

    isJumpingRef.current = true;

    setIsJumping(true);

    jumpTimeoutRef.current = setTimeout(() => {
      isJumpingRef.current = false;
      setIsJumping(false);
    }, 600);
  }, [gameOver]);

  // =========================
  // START GAME
  // =========================

  const startGame = () => {
    if (!username.trim()) {
      alert(
        "Please create a profile before playing."
      );

      setPage("profile");

      return;
    }

    // Reset all game refs.
    scoreRef.current = 0;

    obstaclePositionRef.current = 100;
    coinPositionRef.current = 135;

    stageRef.current = 1;

    obstaclePassedRef.current = false;
    coinCollectedRef.current = false;

    isJumpingRef.current = false;

    // Reset React state.
    setScore(0);
    setCoins(0);

    setObstaclePosition(100);
    setCoinPosition(135);

    setObstacleType("cactus");

    setStage(1);

    setGameOver(false);
    setIsJumping(false);

    setLightning(false);
    setThunderText(false);

    // Make sure the game is running.
    gameRunningRef.current = true;

    setPage("game");
  };

  // =========================
  // RETRY
  // =========================

  const retryGame = () => {
    scoreRef.current = 0;

    obstaclePositionRef.current = 100;
    coinPositionRef.current = 135;

    stageRef.current = 1;

    obstaclePassedRef.current = false;
    coinCollectedRef.current = false;

    isJumpingRef.current = false;

    setScore(0);
    setCoins(0);

    setObstaclePosition(100);
    setCoinPosition(135);

    setObstacleType("cactus");

    setStage(1);

    setGameOver(false);
    setIsJumping(false);

    setLightning(false);
    setThunderText(false);

    gameRunningRef.current = true;
  };

  // =========================
  // EXIT GAME
  // =========================

  const exitGame = () => {
    gameRunningRef.current = false;

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    setGameOver(false);
    setScore(0);
    setCoins(0);

    setPage("home");
  };

  // =========================
  // SPACEBAR
  // =========================

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code === "Space") {
        event.preventDefault();
        jump();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [jump]);

  // =========================
  // LIGHTNING SYSTEM
  // =========================

  useEffect(() => {
    if (page !== "game") {
      return;
    }

    let timeoutId;

    const triggerLightning = () => {
      if (!gameRunningRef.current) {
        return;
      }

      setLightning(true);
      setThunderText(true);

      setTimeout(() => {
        setLightning(false);
      }, 120);

      setTimeout(() => {
        setThunderText(false);
      }, 800);

      timeoutId = setTimeout(
        triggerLightning,
        8000 + Math.random() * 12000
      );
    };

    timeoutId = setTimeout(
      triggerLightning,
      5000 + Math.random() * 10000
    );

    return () => {
      clearTimeout(timeoutId);
    };
  }, [page]);

  // =========================
  // GAME LOOP
  // =========================

  useEffect(() => {
    if (page !== "game") {
      return;
    }

    gameRunningRef.current = true;

    let lastTime = performance.now();

    const gameLoop = (currentTime) => {
      // VERY IMPORTANT:
      // If the game has ended, do not
      // schedule another animation frame.
      if (!gameRunningRef.current) {
        animationRef.current = null;
        return;
      }

      const deltaTime =
        currentTime - lastTime;

      lastTime = currentTime;

      // =========================
      // STAGE
      // =========================

      const currentScore = scoreRef.current;

      const currentStage =
        Math.floor(currentScore / 100) + 1;

      if (
        currentStage !== stageRef.current
      ) {
        stageRef.current = currentStage;
        setStage(currentStage);
      }

      // =========================
      // SPEED
      // =========================

      const speed =
        0.045 +
        (currentStage - 1) * 0.012;

      // =========================
      // OBSTACLE
      // =========================

      let obstaclePositionValue =
        obstaclePositionRef.current;

      obstaclePositionValue -=
        deltaTime * speed;

      if (obstaclePositionValue <= -10) {
        obstaclePositionValue = 100;

        obstaclePassedRef.current = false;

        let obstacles;

        if (currentStage === 1) {
          obstacles = ["cactus"];
        } else if (currentStage === 2) {
          obstacles = [
            "cactus",
            "rock",
          ];
        } else if (currentStage === 3) {
          obstacles = [
            "cactus",
            "rock",
            "tall-cactus",
          ];
        } else if (currentStage === 4) {
          obstacles = [
            "cactus",
            "rock",
            "tall-cactus",
            "log",
          ];
        } else {
          obstacles = [
            "cactus",
            "rock",
            "tall-cactus",
            "log",
            "fire",
          ];
        }

        const randomObstacle =
          obstacles[
            Math.floor(
              Math.random() *
                obstacles.length
            )
          ];

        setObstacleType(randomObstacle);
      }

      obstaclePositionRef.current =
        obstaclePositionValue;

      setObstaclePosition(
        obstaclePositionValue
      );

      // =========================
      // COLLISION
      // =========================

      if (
        obstaclePositionValue < 18 &&
        obstaclePositionValue > 5 &&
        !isJumpingRef.current
      ) {
        // STOP EVERYTHING IMMEDIATELY.
        gameRunningRef.current = false;

        // Cancel the currently scheduled frame.
        if (animationRef.current) {
          cancelAnimationFrame(
            animationRef.current
          );

          animationRef.current = null;
        }

        // Freeze the game.
        setGameOver(true);

        // Save the final score.
        saveScore(scoreRef.current);

        // Do NOT schedule another frame.
        return;
      }

      // =========================
      // SCORE
      // =========================

      if (
        obstaclePositionValue < 5 &&
        !obstaclePassedRef.current
      ) {
        obstaclePassedRef.current = true;

        scoreRef.current += 1;

        setScore(scoreRef.current);
      }

      // =========================
      // COIN
      // =========================

      let coinPositionValue =
        coinPositionRef.current;

      coinPositionValue -=
        deltaTime * speed;

      if (coinPositionValue <= -5) {
        coinPositionValue = 125;

        coinCollectedRef.current = false;
      }

      if (
        coinPositionValue < 18 &&
        coinPositionValue > 5 &&
        isJumpingRef.current &&
        !coinCollectedRef.current
      ) {
        coinCollectedRef.current = true;

        setCoins(
          (previousCoins) =>
            previousCoins + 1
        );

        coinPositionValue = 125;
      }

      coinPositionRef.current =
        coinPositionValue;

      setCoinPosition(
        coinPositionValue
      );

      // =========================
      // SCHEDULE NEXT FRAME
      // =========================

      if (gameRunningRef.current) {
        animationRef.current =
          requestAnimationFrame(
            gameLoop
          );
      }
    };

    animationRef.current =
      requestAnimationFrame(
        gameLoop
      );

    return () => {
      gameRunningRef.current = false;

      if (animationRef.current) {
        cancelAnimationFrame(
          animationRef.current
        );

        animationRef.current = null;
      }
    };
  }, [page, saveScore]);

  // =========================
  // CLEANUP
  // =========================

  useEffect(() => {
    return () => {
      if (jumpTimeoutRef.current) {
        clearTimeout(
          jumpTimeoutRef.current
        );
      }

      if (animationRef.current) {
        cancelAnimationFrame(
          animationRef.current
        );
      }
    };
  }, []);

  // =========================
  // OBSTACLE RENDERING
  // =========================

  const renderObstacle = () => {
    return (
      <div
        className={`obstacle ${obstacleType}`}
      >
        {obstacleType === "cactus" && (
          <>
            <div className="cactus-body"></div>

            <div className="cactus-arm left"></div>

            <div className="cactus-arm right"></div>
          </>
        )}

        {obstacleType === "tall-cactus" && (
          <>
            <div className="cactus-body tall"></div>

            <div className="cactus-arm left"></div>

            <div className="cactus-arm right"></div>
          </>
        )}

        {obstacleType === "rock" && (
          <div className="rock-body"></div>
        )}

        {obstacleType === "log" && (
          <div className="log-body"></div>
        )}

        {obstacleType === "fire" && (
          <div className="fire-body">
            🔥
          </div>
        )}
      </div>
    );
  };

  // =========================
  // HOME
  // =========================

  const renderHome = () => (
    <div className="page home-page">
      <div className="home-glow glow-one"></div>

      <div className="home-glow glow-two"></div>

      <div className="home-glow glow-three"></div>

      <div className="home-card">
        <div className="dino-logo">
          🦖
        </div>

        <h1>DINO RUN</h1>

        <p className="subtitle">
          RUN • JUMP • SURVIVE
        </p>

        <div className="home-best">
          PERSONAL BEST

          <strong>
            {bestScore}
          </strong>
        </div>

        <div className="menu-buttons">
          <button
            className="menu-button profile-button"
            onClick={() =>
              setPage("profile")
            }
          >
            <span className="button-icon">
              👤
            </span>

            <span>
              <strong>
                PROFILE
              </strong>

              <small>
                Customize your runner
              </small>
            </span>
          </button>

          <button
            className="menu-button leaderboard-button"
            onClick={() =>
              setPage("leaderboard")
            }
          >
            <span className="button-icon">
              🏆
            </span>

            <span>
              <strong>
                LEADERBOARD
              </strong>

              <small>
                Chase the highest score
              </small>
            </span>
          </button>

          <button
            className="menu-button play-button"
            onClick={startGame}
          >
            <span className="button-icon">
              ▶
            </span>

            <span>
              <strong>
                PLAY GAME
              </strong>

              <small>
                Enter the storm
              </small>
            </span>
          </button>
        </div>

        <div className="home-footer">
          SPACEBAR TO JUMP
        </div>
      </div>
    </div>
  );

  // =========================
  // PROFILE
  // =========================

  const renderProfile = () => (
    <div className="page">
      <div className="content-card">
        <button
          className="back-button"
          onClick={() =>
            setPage("home")
          }
        >
          ← Back
        </button>

        <h2>Profile</h2>

        <div className="avatar-preview">
          {selectedAvatar ||
            getInitialAvatar()}
        </div>

        <label>
          Username
        </label>

        <input
          type="text"
          placeholder="Enter your username"
          value={username}
          maxLength={15}
          onChange={(event) =>
            setUsername(
              event.target.value
            )
          }
        />

        <h3>
          Choose your avatar
        </h3>

        <div className="avatar-options">
          <button
            className={
              !selectedAvatar
                ? "selected-avatar"
                : ""
            }
            onClick={() =>
              setSelectedAvatar("")
            }
          >
            {getInitialAvatar()}
          </button>

          {AVATARS.map(
            (avatar) => (
              <button
                key={avatar}
                className={
                  selectedAvatar ===
                  avatar
                    ? "selected-avatar"
                    : ""
                }
                onClick={() =>
                  setSelectedAvatar(
                    avatar
                  )
                }
              >
                {avatar}
              </button>
            )
          )}
        </div>

        <button
          className="primary-button"
          onClick={saveProfile}
        >
          Save Profile
        </button>

        <div className="profile-best">
          Personal Best:{" "}
          <strong>
            {bestScore}
          </strong>
        </div>
      </div>
    </div>
  );

  // =========================
  // LEADERBOARD
  // =========================

  const renderLeaderboard = () => (
    <div className="page">
      <div className="content-card leaderboard-card">
        <button
          className="back-button"
          onClick={() =>
            setPage("home")
          }
        >
          ← Back
        </button>

        <h2>
          🏆 Leaderboard
        </h2>

        {leaderboard.length === 0 ? (
          <div className="empty-leaderboard">
            <div>
              🏃
            </div>

            <p>
              No scores yet.
            </p>

            <span>
              Be the first runner
              to make the leaderboard!
            </span>
          </div>
        ) : (
          <div className="leaderboard">
            {[...leaderboard]
              .sort(
                (a, b) =>
                  b.score - a.score
              )
              .map(
                (
                  player,
                  index
                ) => (
                  <div
                    className="leaderboard-row"
                    key={`${player.username}-${index}`}
                  >
                    <span className="rank">
                      #{index + 1}
                    </span>

                    <span className="player-avatar">
                      {player.username
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span className="player-name">
                      {player.username}
                    </span>

                    <span className="player-score">
                      {player.score}
                    </span>
                  </div>
                )
              )}
          </div>
        )}
      </div>
    </div>
  );

  // =========================
  // GAME
  // =========================

  const renderGame = () => (
    <div className="page game-page">
      {lightning && (
        <div className="lightning-flash"></div>
      )}

      {thunderText && (
        <div className="thunder-text">
          ⚡ THUNDER ⚡
        </div>
      )}

      <div className="game-header">
        <button
          className="back-button"
          onClick={exitGame}
        >
          ← Exit
        </button>

        <div className="stage-display">
          STAGE {stage}
        </div>

        <div className="game-stats">
          <span>
            SCORE:{" "}
            <strong>
              {score}
            </strong>
          </span>

          <span>
            🪙 {coins}
          </span>
        </div>
      </div>

      <div
        className="game-area"
        onClick={jump}
      >
        {/* NIGHT SKY */}

        <div className="night-sky">
          <div className="moon">
            🌙
          </div>

          <div className="stars stars-one">
            ✦ · ✧ · ✦ · · ✧
          </div>

          <div className="stars stars-two">
            · ✦ · · ✧ · ✦
          </div>

          <div className="cloud cloud-one">
            ☁
          </div>

          <div className="cloud cloud-two">
            ☁
          </div>
        </div>

        <div className="instructions">
          PRESS SPACE TO JUMP
        </div>

        {/* COIN */}

        <div
          className="coin"
          style={{
            left: `${coinPosition}%`,
          }}
        >
          🪙
        </div>

        {/* GROUND */}

        <div className="ground"></div>

        {/* DINO */}

        <div
          className={`dino ${
            isJumping
              ? "jumping"
              : ""
          }`}
        >
          🦖
        </div>

        {/* OBSTACLE */}

        <div
          className="obstacle-wrapper"
          style={{
            left: `${obstaclePosition}%`,
          }}
        >
          {renderObstacle()}
        </div>

        {/* GAME OVER */}

        {gameOver && (
          <div className="game-over">
            <div className="game-over-card">
              <div className="oops">
                OOPS!
              </div>

              <p>
                You hit an obstacle!
              </p>

              <div className="final-score">
                Score: {score}
              </div>

              <div className="final-coins">
                🪙 Coins: {coins}
              </div>

              <div className="game-over-buttons">
                <button
                  onClick={
                    retryGame
                  }
                >
                  🔄 Retry
                </button>

                <button
                  onClick={
                    exitGame
                  }
                >
                  🚪 Exit Game
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // =========================
  // PAGE SWITCHING
  // =========================

  return (
    <>
      {page === "home" &&
        renderHome()}

      {page === "profile" &&
        renderProfile()}

      {page === "leaderboard" &&
        renderLeaderboard()}

      {page === "game" &&
        renderGame()}
    </>
  );
}

export default App;
