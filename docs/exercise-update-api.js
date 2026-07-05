// Пример использования API для обновления упражнения

/*
PATCH /api/programs/:programId/exercise

Body:
{
  "exerciseId": "67289abc123def456789",  // ID конкретного упражнения
  "comments": "Увеличил вес на 2.5 кг",  // опционально
  "weight": 82.5,                        // опционально
  "count": 10                            // опционально
}

Response: Возвращает обновленную программу со всеми данными
*/

// Пример запроса с fetch:
/*
const updateExercise = async (programId, exerciseData) => {
  const response = await fetch(`/api/programs/${programId}/exercise`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // для отправки cookie с сессией
    body: JSON.stringify(exerciseData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update exercise');
  }
  
  return await response.json();
};

// Использование:
try {
  const updatedProgram = await updateExercise('675437abcd123456789', {
    exerciseId: '67543exercise123456789',
    weight: 85,
    comments: "Хороший подход, увеличиваю вес"
  });
  console.log('Program updated:', updatedProgram);
} catch (error) {
  console.error('Error:', error.message);
}

// Теперь у каждого элемента есть уникальные ID:
// - program._id - ID программы
// - phase._id - ID фазы  
// - week._id - ID недели
// - day._id - ID дня (+ теперь есть day.comments)
// - exercise._id - ID упражнения
*/
