import React, { useState } from 'react';
import { Box, Card, Text, Group, Button, Radio, Slider, Select, Title, Badge, NumberInput, SegmentedControl, ActionIcon, MantineProvider, Popover } from '@mantine/core';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from 'recharts';
import { useLocalStorage } from '@mantine/hooks';
import Metrics from "./components/Metrics";
import { DatePicker } from '@mantine/dates';



export default function App() {
  return (

    <MantineProvider defaultColorScheme="dark">
      <FitnessNutritionTracker />
    </MantineProvider>
  );
}

function FitnessNutritionTracker() {
  const [themeMode, setThemeMode] = useLocalStorage({
    key: 'themeMode_key',
    defaultValue: '',
  });
 
  const isDark = themeMode=== 'dark';

  // --- CARD 1 STATE: Physical Parameters & Calculators ---
  const [height, setHeight] = useLocalStorage({
    key: 'height_key',
    defaultValue: 175,
  });
  const [weight, setWeight] = useLocalStorage({
    key: 'weight_key',
    defaultValue: 75,
  });
  const [age, setAge] = useLocalStorage({
    key: 'age_key',
    defaultValue: 25,
  });
  const [gender, setGender] = useLocalStorage({
    key: 'gender_key',
    defaultValue: 'male',
  });


  const heightInMeters = height / 100;
  const bmi = heightInMeters > 0 ? (weight / (heightInMeters * heightInMeters)).toFixed(1) : 0;

  const bmr = Math.round(
    (10 * weight) + (6.25 * height) - (5 * age) + (gender === 'male' ? 5 : -161)
  );

  // --- CARD 2 & 3 STATE: Food Diary, Macros & Charts ---
  const [value, setValue] = useState(new Date());
  const [opened1, setOpened1] = useState(false);

  const [logBurn, setLogBurn] = useState('meal');
  const [selectedMeal, setSelectedMeal] = useState('Breakfast');
  const [logMode, setLogMode] = useState('add');
  const [chartView, setChartView] = useState('calories');
  
  const [caloriesInput, setCaloriesInput] = useState(0);
  const [proteinInput, setProteinInput] = useState(0);
  const [carbsInput, setCarbsInput] = useState(0);
  const [fatInput, setFatInput] = useState(0);

  const [snackCount, setSnackCount] = useState(0);
  const [mealCalories, setMealCalories] = useLocalStorage({
    key: 'meal_calories_key',
    defaultValue: { Breakfast: 0, Lunch: 0, Dinner: 0, Snack: 0 } // Clean, flat object
  });

  const [macros, setMacros] = useLocalStorage({
  key: 'macro_nutrients_key',
  defaultValue: { protein: 0, carbs: 0, fat: 0 }
});
    const handleDateChange = (date) => {
      setValue(date);
      setOpened1(false);
    };
  const handleLogModifier = () => {
    if (caloriesInput <= 0 && proteinInput <= 0 && carbsInput <= 0 && fatInput <= 0) return;
    const modifier = logMode === 'add' ? 1 : -1;

    setMealCalories((prev) => ({
      ...prev,
      [selectedMeal]: Math.max(0, prev[selectedMeal] + (caloriesInput * modifier))
    }));

    setMacros((prev) => ({
      protein: Math.max(0, prev.protein + (proteinInput * modifier)),
      carbs: Math.max(0, prev.carbs + (carbsInput * modifier)),
      fat: Math.max(0, prev.fat + (fatInput * modifier))
    }));

    if (selectedMeal === 'Snack') {
        setSnackCount((prevCount) => Math.max(0, prevCount + (1 * modifier)));
      }
  
      setCaloriesInput(0);
      setProteinInput(0);
      setCarbsInput(0);
      setFatInput(0);
    };
 

 

  const totalEaten = mealCalories.Breakfast + mealCalories.Lunch + mealCalories.Dinner + mealCalories.Snack;
  const remainingCalories = bmr - totalEaten;

  const calorieChartData = [
    { name: 'Breakfast', value: mealCalories.Breakfast, color: '#0088FE' },
    { name: 'Lunch', value: mealCalories.Lunch, color: '#00C49F' },
    { name: 'Dinner', value: mealCalories.Dinner, color: '#FFBB28' },
    { name: 'Snack', value: mealCalories.Snack, color: '#FF8042' }
  ].filter(meal => meal.value > 0);

  const macroChartData = [
    { name: 'Protein', value: macros.protein, color: '#339af0' },
    { name: 'Carbs', value: macros.carbs, color: '#cc5de8' },
    { name: 'Fat', value: macros.fat, color: '#fcc419' }
  ].filter(macro => macro.value > 0);

  const activeDataArray = chartView === 'calories' ? calorieChartData : macroChartData;
  const fallbackData = [{ name: 'No data logged yet', value: 1, color: isDark ? '#2c2e33' : '#ced4da' }];
  const visibleData = activeDataArray.length > 0 ? activeDataArray : fallbackData;
                                                                                                                                    
  // UPDATED SHADINGS: Cards are dark gray in dark mode, and a rich dark gray-silver in light mode
  const cardBgColor = isDark ? '#25262b' : '#e9ecef';
  const cardBorderColor = isDark ? '#373a40' : '#dee2e6';

  return (
    <Box 
      style={{ 
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', width: '100%', padding: '24px 16px', boxSizing: 'border-box',
        backgroundColor: isDark ? '#1a1b1e' : '#f8f9fa', color: isDark ? '#c1c2c5' : '#212529',
        transition: 'background-color 0.2s ease, color 0.2s ease'
      }}
    >
      <Group justify="space-between" style={{ width: '100%', maxWidth: 1120 }} mb="xl" px="xs">
        <Title order={3}>💪 Fitness & Nutrition Tracker</Title>
        <ActionIcon 
          variant="outline" color={isDark ? 'yellow' : 'blue'} 
          onClick={() => setThemeMode(isDark ? 'light' : 'dark')} size="lg"
        >
          {isDark ? '☀️' : '🌙'}
        </ActionIcon>
      </Group>

      <Box style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'flex-start', width: '100%', maxWidth: 1120 }}>
        


         {/* ================= CARD 3 ================= */}
         <Card 
          shadow="sm" p="lg" radius="md" withBorder 
          style={{ width: 360, minHeight: 560, backgroundColor: cardBgColor, borderColor: cardBorderColor, color: 'inherit' }}
        >
          <Group justify="space-between" mb="xs" style={{ alignItems: 'center' }}>
            <Title order={4}>3. Distribution</Title>
            <Badge color={chartView === 'calories' ? "blue" : "purple"} size="sm">{chartView === 'calories' ? "Calories" : "Macros"}</Badge>
          </Group>
          <Text size="xs" c="dimmed" mb="xs">
            {chartView === 'calories' ? "Intake by meal clusters" : "Total calculated macro grams"}
          </Text>

          <Box style={{ width: '100%', height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip 
                  contentStyle={{ backgroundColor: isDark ? '#1a1b1e' : '#fff', borderColor: isDark ? '#373a40' : '#e9ecef' }}
                  itemStyle={{ color: isDark ? '#c1c2c5' : '#000' }}
                  formatter={(value, name) => [activeDataArray.length > 0 ? (chartView === 'calories' ? `${value} kcal` : `${value}g`) : '0', name]} 
                />
                <Pie data={visibleData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={activeDataArray.length > 0 ? 4 : 0} dataKey="value">
                  {visibleData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                {activeDataArray.length > 0 && <Legend verticalAlign="bottom" height={24} iconSize={10} style={{ fontSize: '11px' }} />}
              </PieChart>
            </ResponsiveContainer>
          </Box>

          <Button variant="light" color="gray" size="xs" fullWidth onClick={() => setChartView(chartView === 'calories' ? 'macros' : 'calories')} mb="sm">
            🔄 Switch View
          </Button>

          <Box style={{ borderTop: `1px solid ${cardBorderColor}`, paddingTop: '8px' }}>
            <Text size="xs" fw={500} c="dimmed" mb={4}>Total Macros Tracked:</Text>
            <Group justify="flex-start" gap="md" mb="xs">
              <Text size="xs">🔹 P: <b>{macros.protein}g</b></Text>
              <Text size="xs">🟪 C: <b>{macros.carbs}g</b></Text>
              <Text size="xs">🔸 F: <b>{macros.fat}g</b></Text>
            </Group>

            <Group justify="space-between" mb={2} style={{ borderTop: `1px dashed ${cardBorderColor}`, paddingTop: '6px' }}>
              <Text size="xs" fw={500}>Logged Intake:</Text>
              <Text size="xs" fw={600}>{totalEaten} / {bmr} kcal</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={600}>Remaining Balance:</Text>
              <Text size="sm" fw={700} c={remainingCalories < 0 ? "red" : "teal"}>{remainingCalories} kcal</Text>
            </Group>
          </Box>
        </Card>
        {/* ================= CARD 1 ================= */}
        
        <Metrics
         gender={gender}
         setGender={setGender}
         height={height}
         setHeight={setHeight}
         weight={weight}
         setWeight={setWeight}
         age={age}
         setAge={setAge}
         bmi={bmi}
         bmr={bmr}
         cardBgColor={cardBgColor}
         cardBorderColor={cardBorderColor}
         heightInMeters={heightInMeters}
        />





        {/* ================= CARD 2 ================= */}
        <Card 
          shadow="sm" p="lg" radius="md" withBorder 
          style={{ width: 360, minHeight: 560, backgroundColor: cardBgColor, borderColor: cardBorderColor, color: 'inherit' }}
        >
          <Group position="apart" align="center" mb="xs" noWrap>
          <Title order={4} mb="xs">2. Meals Logger</Title>

          <Popover
          opened={opened1}
          onChange={setOpened1}
          position="bottom-start"
          shadow="md"
          >
            <Popover.Target>
            <Button
            size="xs"
            compact
            px={6}
            onClick={() => setOpened1((o) => !o)}
            >
            {value
              ? value.toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                })
              : 'Date'}
          </Button>
          </Popover.Target>

            <Popover.Dropdown>
              <DatePicker value={value} 
              onChange={handleDateChange} 
              defaultDate={new Date()} 
              />
            </Popover.Dropdown>
          </Popover>
          
          
          {/* Log Burns Toggle Button */}
          <Button
            size="xs"
            compact
            
            color={logBurn === 'meal' ? 'orange' : 'blue'}
            px={6}
            onClick={() => setLogBurn(logBurn === 'meal' ? 'burn' : 'meal')}
          >
            {logBurn === 'meal' ? 'Log burns' : 'Log meals'}
          </Button>
          </Group>
        

          <Text size="xs" c="dimmed" mb="md">Add or remove entries to correct mistakes</Text>

          <Group justify="space-between" mb="sm" gap="xs">
            <Select
              label="Meal Group" value={selectedMeal} onChange={setSelectedMeal}
              data={['Breakfast', 'Lunch', 'Dinner', 'Snack']} style={{ flex: 1, minWidth: '130px' }}  
              styles={{
                label: { color: 'inherit' }
              }}
            />
            <Box style={{ width: 110 }}>
              <Text size="xs" fw={500} mb={3}>Mode</Text>
              <SegmentedControl
                fullWidth value={logMode} onChange={setLogMode} color={logMode === 'add' ? 'blue' : 'red'}
                data={[{ label: '＋', value: 'add' }, { label: '－', value: 'subtract' }]}
              />
            </Box>
          </Group>

          <Group grow mb="sm">
            <NumberInput label="Calories" value={caloriesInput} onChange={(val) => setCaloriesInput(Number(val) || 0)} min={0} 
            styles={{
              label: { color: 'inherit' }
            }}/>
            <NumberInput label="Protein (g)" value={proteinInput} onChange={(val) => setProteinInput(Number(val) || 0)} min={0} 
            styles={{
              label: { color: 'inherit' }
            }}/>
            
          </Group>

          <Group grow mb="md">
            <NumberInput label="Carbs (g)" value={carbsInput} onChange={(val) => setCarbsInput(Number(val) || 0)} min={0} 
            styles={{
              label: { color: 'inherit' }
            }}/>
            <NumberInput label="Fat (g)" value={fatInput} onChange={(val) => setFatInput(Number(val) || 0)} min={0} 
            styles={{
              label: { color: 'inherit' }
            }}/>
          </Group>

          <Button color={logMode === 'add' ? 'blue' : 'red'} fullWidth onClick={handleLogModifier} mt="xs">
            {logMode === 'add' ? 'Apply Intake Log' : 'Deduct Intake Log'}
          </Button>

          <Box mt="lg" style={{ borderTop: `1px solid ${cardBorderColor}`, paddingTop: '10px' }}>
            <Text size="xs" fw={500} c="dimmed"  mb={4}>Logged Meal Calories:</Text>
            <Text size="xs">☕ Breakfast: <b>{mealCalories.Breakfast} kcal</b></Text>
            <Text size="xs">🥪 Lunch: <b>{mealCalories.Lunch} kcal</b></Text>
            <Text size="xs">🍝 Dinner: <b>{mealCalories.Dinner} kcal</b></Text>
            
            <Group justify="space-between" mt={2}>
              <Text size="xs">🍏 Snack: <b>{mealCalories.Snack} kcal</b></Text>
              {snackCount > 0 && (
                <Badge color="orange" size="xs" variant="light">
                  Logged {snackCount} {snackCount === 1 ? 'time' : 'times'}
                </Badge>
              )}
            </Group>
          </Box>
        </Card>

       

      </Box>
    </Box>
  );
}
