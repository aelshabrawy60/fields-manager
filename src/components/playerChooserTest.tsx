import { useState } from 'react';
import PlayerChooser from './PlayerChooser';

// Match the Player interface from the PlayerChooser component
interface Player {
    name: string,
    id: string,
    phone: string
}

const ParentComponent = () => {
    // State to store the current player info received from PlayerChooser
    const [currentPlayer, setCurrentPlayer] = useState<Player | undefined>(undefined);
    
    // Handler for player selection/input changes
    const handlePlayerChange = (player: Player | undefined) => {
        setCurrentPlayer(player);
        
        // You can also perform additional actions when the player changes
        if (player) {
            console.log('Player data received:', player);
            // If the player has an id, it's a selected player from the database
            // If the id is empty, it's manually typed information
            if (player.id) {
                console.log('Selected existing player');
            } else {
                console.log('New player information entered');
            }
        } else {
            console.log('Player selection cleared');
        }
    };
    
    // Function to submit the form with player data
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (currentPlayer) {
            // Process the player data
            console.log('Submitting form with player:', currentPlayer);
            
            // Example API call
            // submitReservation({
            //    playerId: currentPlayer.id || null,
            //    playerName: currentPlayer.name,
            //    playerPhone: currentPlayer.phone,
            //    // other form data...
            // });
        } else {
            console.log('No player selected');
        }
    };
    
    return (
        <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-6 text-center">حجز جديد</h2>
            
            <form onSubmit={handleSubmit}>
                {/* Player selection section */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium mb-3">معلومات اللاعب</h3>
                    
                    {/* Pass groupId and onChange handler to PlayerChooser */}
                    <PlayerChooser 
                        groupId="1" 
                        onChange={handlePlayerChange} 
                    />
                </div>
                
                {/* Display the current player information (optional) */}
                {currentPlayer && (
                    <div className="mb-6 p-3 bg-blue-50 rounded-lg">
                        <h4 className="font-medium">بيانات اللاعب المحددة:</h4>
                        <p>الاسم: {currentPlayer.name}</p>
                        <p>الهاتف: {currentPlayer.phone}</p>
                        <p>المعرف: {currentPlayer.id || 'لاعب جديد'}</p>
                    </div>
                )}
                
                {/* Other form elements would go here */}
                {/* For example: date/time selection, court selection, etc. */}
                
                {/* Submit button */}
                <button
                    type="submit"
                    className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition duration-200"
                >
                    تأكيد الحجز
                </button>
            </form>
        </div>
    );
};

export default ParentComponent;