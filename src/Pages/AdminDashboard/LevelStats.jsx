import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card } from '../../components/ui/card';
import { FETCH_LEVEL_STATS,FETCH_LEADERBOARD,FETCH_STUCK_TEAMS } from '../../constants';
import QuestionStats from './QuestionStats';
import { Trophy,ArrowLeft } from 'lucide-react';
export function LevelStats() {
  const [levelStats, setLevelStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedLevelData, setSelectedLevelData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);


  const [stuckTeams, setStuckTeams] = useState([]);
const [stuckLoading, setStuckLoading] = useState(true);

  const SET_TIMER_FOR_REFRESHING_STATS = 300000;
  const SET_TIMER_FOR_REFRESHING_LEADERBOARD = 600000;

  const fetchStats = async () => {
    try {
      const response = await axios.get(FETCH_LEVEL_STATS, {
        withCredentials: true
      });
      if (response.data.success) {
        setLevelStats(response.data.levelStats);
      }
    } catch (error) {
      console.error('Error fetching level stats:', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchLeaderboard = async () => {
    try{
      console.log("Fetching leaderboard");
      setLeaderboardLoading(true);
      const response = await axios.get(FETCH_LEADERBOARD, {
        withCredentials: true
      });
      if(response.data.success){
        setLeaderboard(response.data.leaderboard || []);
        console.log("LEADERBOARD: ", response.data.leaderboard);
      }
      setLeaderboardLoading(false);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setLeaderboard([]);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const fetchStuckTeams = async () => {
  try {
    setStuckLoading(true);

    const response = await axios.get(FETCH_STUCK_TEAMS, {
      withCredentials: true
    });

    if (response.data.success) {
      setStuckTeams(response.data.stuckTeams || []);
    }

  } catch (error) {
    console.error("Error fetching stuck teams:", error);
    setStuckTeams([]);
  } finally {
    setStuckLoading(false);
  }
};

  useEffect(() => {
    const fetchInitialData = async () => {
      await Promise.all([
          fetchStats(),
          fetchLeaderboard(),
           fetchStuckTeams()
      ]);
  };

  fetchInitialData();

  // Set up intervals for both fetches
  const statsInterval = setInterval(fetchStats, SET_TIMER_FOR_REFRESHING_STATS);
  const leaderboardInterval = setInterval(fetchLeaderboard, SET_TIMER_FOR_REFRESHING_LEADERBOARD); // Update leaderboard every minute
  const stuckInterval = setInterval(fetchStuckTeams, 10000);

  return () => {
    clearInterval(statsInterval);
    clearInterval(leaderboardInterval);
    clearInterval(stuckInterval);
};

    
  }, []);

  return (
    <div className="space-y-6">

      
       {/* Leaderboard Card */}
          <Card className="backdrop-blur-xl bg-black/30 border-white/10 p-6">
            <div className="flex items-center gap-2 mb-6">
              <Trophy className="w-6 h-6 text-yellow-500" />
              <h2 className="text-xl font-bold text-white">Leaderboard</h2>
            </div>

            {leaderboardLoading ? (
              <div className="text-center text-white py-4">Loading leaderboard...</div>
            ) : leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-4">
                {leaderboard.map((team, index) => (
                  <div
                    key={team._id || index}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      index === 0 ? 'bg-yellow-500/20' :
                      index === 1 ? 'bg-gray-400/20' :
                      index === 2 ? 'bg-orange-700/20' :
                      'bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-lg font-bold ${
                        index === 0 ? 'text-yellow-500' :
                        index === 1 ? 'text-gray-400' :
                        index === 2 ? 'text-orange-700' :
                        'text-white'
                      }`}>
                        #{index + 1}
                      </span>
                      <div>
                        <p className="text-white font-medium">
                          {team.teamName}
                        </p>
                        <p className="text-sm text-gray-400">
                          {team.hasCompletedAllLevels 
                            ? "Finished" 
                            : `Level ${team.currentLevel?.level || team.level || 'N/A'}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {team.hasCompletedAllLevels ? (
                        <span className="text-green-400 font-bold">
                          ✓ Complete
                        </span>
                      ) : (
                        <p className="text-lg font-bold text-purple-400">
                          Level {team.currentLevel?.level || team.level || 'N/A'}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-white py-4">No teams found</div>
            )}
          </Card>
          <Card className="backdrop-blur-xl bg-black/30 border-white/10 p-6">
  <h2 className="text-xl font-bold text-white mb-6">
    ⚠ Teams Stuck on Levels
  </h2>

  {stuckLoading ? (
    <div className="text-white text-center py-4">
      Checking teams...
    </div>
  ) : stuckTeams.length > 0 ? (
    <div className="space-y-3">
      {stuckTeams.map((team, index) => (
        <div
          key={index}
          className="flex justify-between items-center bg-red-500/20 p-3 rounded-lg"
        >
          <div>
            <p className="text-white font-semibold">
              {team.teamName}
            </p>
            <p className="text-gray-400 text-sm">
              Level {team.level}
            </p>
          </div>

          <span className="text-red-400 font-bold">
            {team.minutesStuck} min
          </span>
        </div>
      ))}
    </div>
  ) : (
    <div className="text-gray-400 text-center">
      No teams stuck currently 🚀
    </div>
  )}
</Card>
          <h2 className="text-2xl font-bold text-white">Level Statistics</h2>
      {loading ? (
        <div className="text-white">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {levelStats.map((level) => (
            <Card 
              key={level.levelId || `completion-${level.levelNumber}`}
              className={`${
                level.isCompletionLevel 
                  ? 'bg-green-900/30 border-green-500/30' 
                  : 'bg-black/30 border-white/10'
              } p-6 hover:bg-black/40 transition-colors cursor-pointer`}
              onClick={() => {
                setSelectedLevel(level.levelId);
                setSelectedLevelData(level);
              }}
            >
              <h3 className="text-xl font-bold text-white mb-4">
                {level.isCompletionLevel ? (
                  <span className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> Finished
                  </span>
                ) : (
                  `Level ${level.levelNumber}`
                )}
              </h3>
              <div className="space-y-2">
                <p className={level.isCompletionLevel ? "text-green-400" : "text-purple-400"}>
                  Teams {level.isCompletionLevel ? 'completed' : 'in this level'}: {level.totalTeams}
                </p>
                {!level.isCompletionLevel && (
                  <p className="text-gray-400">
                    Total questions: {level.totalQuestions}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedLevelData && (
        <QuestionStats 
          levelId={selectedLevel}
          levelData={selectedLevelData}
          onClose={() => {
            setSelectedLevel(null);
            setSelectedLevelData(null);
          }} 
        />
      )}
    </div>
  );
}
