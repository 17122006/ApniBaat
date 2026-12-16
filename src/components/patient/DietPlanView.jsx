
import React, { useEffect, useState } from 'react';
import {
  Utensils, Droplets, CheckCircle2, RefreshCw,
  Coffee, Sun, Apple, Moon, Dumbbell,
  ChevronLeft, ChevronRight, Plus, X, Pencil, Trash2
} from 'lucide-react';
import { WEEKLY_DIET_PLANS } from '../../data/mockData';
import './DietPlanView.css';

const STORAGE_KEY = 'apnibaat-diet-history';

const MEAL_TYPES = [
  { id: 'breakfast', name: 'Breakfast', icon: Coffee },
  { id: 'morning', name: 'Morning Snack', icon: Apple },
  { id: 'lunch', name: 'Lunch', icon: Sun },
  { id: 'evening', name: 'Evening Snack', icon: Apple },
  { id: 'dinner', name: 'Dinner', icon: Moon },
];

const FOOD_IMAGES = {
  idli: '/images/food/idli.jpeg',
  sambar: '/images/food/sambar.jpeg',
  dosa: '/images/food/dosa.jpeg',
  poha: '/images/food/poha.jpeg',
  upma: '/images/food/upma.jpeg',
  rice: '/images/food/rice-dal.jpeg',
  dal: '/images/food/rice-dal.jpeg',
  chapati: '/images/food/chapati.jpeg',
  vegetable: '/images/food/vegetables.jpeg',
  curd: '/images/food/curd-rice.jpeg',
  banana: '/images/food/banana.jpeg',
  fruit: '/images/food/fruits.jpeg',
  chana: '/images/food/roasted-chana.jpeg',
  peanuts: '/images/food/peanuts.jpeg',
  sprouts: '/images/food/sprouts.jpeg',
  khichdi: '/images/food/khichdi.jpeg',
  apple: '/images/food/fruits.jpeg',
  papaya: '/images/food/fruits.jpeg',
  corn: '/images/food/vegetables.jpeg',
  sweet: '/images/food/fruits.jpeg',
};

const getFoodImage = (food) => {
  const name = String(food || '').toLowerCase();

  const match = Object.keys(FOOD_IMAGES).find((key) =>
    name.includes(key)
  );

  return match ? FOOD_IMAGES[match] : '/images/food/vegetables.jpeg';
};

const ALTERNATIVES = {
  breakfast: ['Idli with sambar', 'Vegetable upma', 'Dosa with chutney', 'Poha'],
  morning: ['Banana', 'Apple', 'Papaya', 'Seasonal fruit'],
  lunch: ['Rice with dal', 'Chapati with vegetable curry', 'Curd rice with vegetables'],
  evening: ['Roasted chana', 'Peanuts', 'Boiled sweet corn', 'Sprouts'],
  dinner: ['Chapati with dal', 'Rice with sambar', 'Vegetable khichdi', 'Dosa with sambar'],
};

const todayString = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const getSavedHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export default function DietPlanView({
  currentWeek,
  onSelectWeek,
  onUpdateNextWeek,
}) {
  const plan = WEEKLY_DIET_PLANS[currentWeek] || WEEKLY_DIET_PLANS[1];

  const [history, setHistory] = useState(getSavedHistory);
  const [selectedDate, setSelectedDate] = useState(todayString());
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const [waterHistory, setWaterHistory] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('apnibaat-water-history')) || {};
  } catch {
    return {};
  }
});

const waterCount = waterHistory[selectedDate] || 0;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedFood, setSelectedFood] = useState(null);
  const [formData, setFormData] = useState({
    food: '',
    category: 'breakfast',
    date: todayString(),
    image: '',
    notes: '',
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);
  useEffect(() => {
  localStorage.setItem(
    'apnibaat-water-history',
    JSON.stringify(waterHistory)
  );
}, [waterHistory]);
const updateWater = (count) => {
  setWaterHistory((previous) => ({
    ...previous,
    [selectedDate]: count,
  }));
};
  const selectedRecords = history.filter(
    (item) => item.date === selectedDate
  );

  const monthYear = visibleMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const firstDay = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1
  ).getDay();

  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array((firstDay + 6) % 7).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const changeMonth = (amount) => {
    setVisibleMonth((previous) =>
      new Date(previous.getFullYear(), previous.getMonth() + amount, 1)
    );
  };

  const selectCalendarDate = (day) => {
    const date = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      day
    );
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    setSelectedDate(dateString);
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      food: '',
      category: 'breakfast',
      date: selectedDate,
      image: '',
      notes: '',
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setFormData({
      food: item.food,
      category: item.category,
      date: item.date,
      image: item.image || '',
      notes: item.notes || '',
    });
    setShowForm(true);
    setSelectedFood(null);
  };

  const saveFood = (event) => {
    event.preventDefault();

    if (!formData.food.trim()) return;

    if (editingId) {
      setHistory((previous) =>
        previous.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item
        )
      );
    } else {
      setHistory((previous) => [
        ...previous,
        {
          id: makeId(),
          ...formData,
          completed: true,
          addedByUser: true,
        },
      ]);
    }

    setSelectedDate(formData.date);
    const chosenDate = new Date(`${formData.date}T12:00:00`);
    setVisibleMonth(new Date(chosenDate.getFullYear(), chosenDate.getMonth(), 1));
    setShowForm(false);
  };

  const addSuggestedFood = (category, food) => {
    setHistory((previous) => [
      ...previous,
      {
        id: makeId(),
        date: selectedDate,
        category,
        food,
        image: getFoodImage(food),
        notes: 'Added from the suggested diet plan.',
        completed: true,
        addedByUser: false,
      },
    ]);
  };

  const toggleCompleted = (id) => {
    setHistory((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const deleteFood = (id) => {
    setHistory((previous) => previous.filter((item) => item.id !== id));
    setSelectedFood(null);
  };

  const getHistoryFoodImage = (item) =>
    item.image || getFoodImage(item.food);

  const formatDate = (dateString) =>
    new Date(`${dateString}T12:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const suggestedMeals = [
    { id: 'breakfast', name: 'Breakfast', icon: Coffee, food: plan.breakfast },
    { id: 'morning', name: 'Morning Snack', icon: Apple, food: ALTERNATIVES.morning[0] },
    { id: 'lunch', name: 'Lunch', icon: Sun, food: plan.lunch },
    { id: 'evening', name: 'Evening Snack', icon: Apple, food: ALTERNATIVES.evening[0] },
    { id: 'dinner', name: 'Dinner', icon: Moon, food: plan.dinner },
  ];

  const completedCount = selectedRecords.filter((item) => item.completed).length;

  return (
    <div className="diet-page">
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Utensils size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Diet Plan</h2>
            <p className="page-subtitle">{plan.title}</p>
          </div>
        </div>
      </div>

      <div className="grid-2-media diet-top-section">
        <div className="diet-visual-card">
          <img
  src="/images/food/diet-hero.jpg"
  alt="Healthy balanced meal"
  className="diet-hero-photo"
/>
          <p className="diet-focus-tip">{plan.focusTip}</p>
          <div className="diet-caption-pill">Eat Healthy, Feel Healthy ♡</div>
        </div>

        <div className="card diet-plan-card">
          <div className="pill-tabs diet-week-tabs">
            {[1, 2, 3, 4].map((week) => (
              <button
                key={week}
                type="button"
                className={`pill-tab ${currentWeek === week ? 'active' : ''}`}
                onClick={() => onSelectWeek(week)}
              >
                Week {week}
              </button>
            ))}
          </div>

          <h3>Suggested meals</h3>
          <p className="diet-small-note">
            Add a suggested meal to your history when you eat it.
          </p>

          <div className="diet-suggested-list">
            {suggestedMeals.map((meal) => {
              const Icon = meal.icon;
              return (
                <div className="diet-suggested-item" key={meal.id}>
                  <img src={getFoodImage(meal.food)} alt={meal.food} />
                  <div className="diet-suggested-info">
                    <strong>{meal.name}</strong>
                    <p>{meal.food}</p>
                  </div>
                  <button
                    type="button"
                    className="diet-add-suggested"
                    onClick={() => addSuggestedFood(meal.id, meal.food)}
                    aria-label={`Add ${meal.name} to food history`}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="btn-primary diet-next-week"
            onClick={onUpdateNextWeek}
          >
            Update Next Week
          </button>
        </div>
      </div>

      <section className="card diet-calendar-card">
        <div className="diet-section-heading">
          <div>
            <h3>Monthly Food Calendar</h3>
            <p>Choose a date to view or add your food history.</p>
          </div>
          <button type="button" className="btn-primary diet-add-food" onClick={openAddForm}>
            <Plus size={17} /> Add Food
          </button>
        </div>

        <div className="diet-calendar-month">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
            <ChevronLeft />
          </button>
          <h3>{monthYear}</h3>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
            <ChevronRight />
          </button>
        </div>

        <div className="diet-calendar-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div className="diet-calendar-weekday" key={day}>{day}</div>
          ))}

          {calendarCells.map((day, index) => {
            if (!day) {
              return <div className="diet-calendar-empty" key={`empty-${index}`} />;
            }

            const date = new Date(
              visibleMonth.getFullYear(),
              visibleMonth.getMonth(),
              day
            );
            const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            const hasHistory = history.some((item) => item.date === dateString);

            return (
              <button
                type="button"
                key={dateString}
                className={`diet-calendar-day ${selectedDate === dateString ? 'selected' : ''} ${todayString() === dateString ? 'today' : ''}`}
                onClick={() => selectCalendarDate(day)}
              >
                <span>{day}</span>
                {hasHistory && <i />}
              </button>
            );
          })}
        </div>

        <div className="diet-calendar-legend">
          <span><i /> Days with food history</span>
          <span><b /> Selected date</span>
        </div>
      </section>

      <section className="card diet-history-card">
        <div className="diet-section-heading">
          <div>
            <h3>Food History</h3>
            <p>{formatDate(selectedDate)}</p>
          </div>
          <span className="diet-history-count">
            {selectedRecords.length} {selectedRecords.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {selectedRecords.length === 0 ? (
          <div className="diet-empty-history">
            <span>🍽️</span>
            <strong>No food entries for this date</strong>
            <p>Add the meals and snacks you actually ate.</p>
            <button type="button" className="btn-primary" onClick={openAddForm}>
              <Plus size={16} /> Add Food
            </button>
          </div>
        ) : (
          <>
            <div className="diet-history-progress">
              {completedCount} of {selectedRecords.length} entries marked as eaten
            </div>
            <div className="diet-food-grid">
              {selectedRecords.map((item) => {
                const category = MEAL_TYPES.find((meal) => meal.id === item.category);
                return (
                  <article className="diet-food-card" key={item.id}>
                    <button
                      type="button"
                      className="diet-food-image-button"
                      onClick={() => setSelectedFood(item)}
                      aria-label={`View ${item.food} details`}
                    >
                      <img src={getHistoryFoodImage(item)} alt={item.food} />
                    </button>
                    <div className="diet-food-card-content">
                      <span className="diet-food-category">{category?.name || 'Meal'}</span>
                      <button
                        type="button"
                        className="diet-food-name"
                        onClick={() => setSelectedFood(item)}
                      >
                        {item.food}
                      </button>
                      <div className="diet-food-actions">
                        <button
                          type="button"
                          className={`diet-eaten-btn ${item.completed ? 'done' : ''}`}
                          onClick={() => toggleCompleted(item.id)}
                        >
                          <CheckCircle2 size={15} />
                          {item.completed ? 'Eaten' : 'Mark eaten'}
                        </button>
                        <button
                          type="button"
                          className="diet-icon-btn"
                          onClick={() => openEditForm(item)}
                          aria-label="Edit food"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="diet-icon-btn delete"
                          onClick={() => deleteFood(item.id)}
                          aria-label="Delete food"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <div className="diet-extra-grid">
        <div className="card diet-water-card">
          <div className="diet-extra-heading">
            <Droplets size={22} />
            <div>
              <h3>Water Intake</h3>
              <p>Track your daily hydration</p>
            </div>
          </div>
          <div className="diet-water-count">{waterCount} / 8glasses</div>
          <div className="diet-water-glasses">
            {Array.from({ length: 8 }, (_, index) => (
              <button
                type="button"
                key={index}
                className={`diet-water-glass ${index < waterCount ? 'filled' : ''}`}
                onClick={() => updateWater(index + 1)}
                aria-label={`Set water intake to ${index + 1} glasses`}
              >
                <Droplets size={20} />
              </button>
            ))}
          </div>
          <button type="button" className="diet-water-reset" onClick={() => updateWater(0)}>
            Reset water tracker
          </button>
        </div>

        <div className="card diet-advice-card">
          <div className="diet-extra-heading">
            <Dumbbell size={22} />
            <div>
              <h3>Daily Wellness Tip</h3>
              <p>Small healthy habits matter</p>
            </div>
          </div>
          <div className="diet-advice-row"><span>🥗</span><p>{plan.avoid}</p></div>
          <div className="diet-advice-row"><span>🏃‍♀️</span><p>{plan.exercise}</p></div>
          <p className="diet-footer-tip">
            Eat regularly, stay hydrated and choose foods that suit your needs.
          </p>
        </div>
      </div>

      {showForm && (
        <div className="diet-modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="diet-modal" onSubmit={saveFood} onClick={(event) => event.stopPropagation()}>
            <div className="diet-modal-heading">
              <h3>{editingId ? 'Edit Food Entry' : 'Add Food You Ate'}</h3>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close form">
                <X />
              </button>
            </div>

            <label>Food name</label>
            <input
              required
              value={formData.food}
              onChange={(event) => setFormData({ ...formData, food: event.target.value })}
              placeholder="Example: Rice with sambar"
            />

            <label>Meal category</label>
            <select
              value={formData.category}
              onChange={(event) => setFormData({ ...formData, category: event.target.value })}
            >
              {MEAL_TYPES.map((meal) => (
                <option value={meal.id} key={meal.id}>{meal.name}</option>
              ))}
            </select>

            <label>Date</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(event) => setFormData({ ...formData, date: event.target.value })}
            />

            <label>Food image URL (optional)</label>
            <input
              type="url"
              value={formData.image}
              onChange={(event) => setFormData({ ...formData, image: event.target.value })}
              placeholder="Paste an image link"
            />

            <label>Notes (optional)</label>
            <textarea
              value={formData.notes}
              onChange={(event) => setFormData({ ...formData, notes: event.target.value })}
              placeholder="Add any notes about this meal"
              rows="3"
            />

            <button type="submit" className="btn-primary diet-save-button">
              {editingId ? 'Save Changes' : 'Save Food Entry'}
            </button>
          </form>
        </div>
      )}

      {selectedFood && (
        <div className="diet-modal-backdrop" onClick={() => setSelectedFood(null)}>
          <div className="diet-food-detail-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="diet-detail-close"
              onClick={() => setSelectedFood(null)}
              aria-label="Close details"
            >
              <X />
            </button>
            <img src={getHistoryFoodImage(selectedFood)} alt={selectedFood.food} />
            <div className="diet-detail-content">
              <span className="diet-food-category">
                {MEAL_TYPES.find((meal) => meal.id === selectedFood.category)?.name || 'Meal'}
              </span>
              <h3>{selectedFood.food}</h3>
              <p>{formatDate(selectedFood.date)}</p>
              {selectedFood.notes && <p>{selectedFood.notes}</p>}
              <button
                type="button"
                className="btn-primary"
                onClick={() => openEditForm(selectedFood)}
              >
                <Pencil size={16} /> Edit Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
