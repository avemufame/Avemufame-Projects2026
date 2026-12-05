import React, { useState } from 'react';
import { Box, Card, Text, Group, Button, Select, Title, Badge, NumberInput, SegmentedControl } from '@mantine/core';



export default function MealLogger({ cardBgColor, cardBorderColor, selectedMeal, setSelectedMeal, logMode, setLogMode, caloriesInput, setCaloriesInput, proteinInput, setProteinInput, carbsInput, setCarbsInput, fatInput, setFatInput, snackCount, setSnackCount, mealCalories, setMealCalories, macros, setMacros }) {

    
  
  
    return (

    <>
    <Card 
          shadow="sm" p="lg" radius="md" withBorder 
          style={{ width: 360, minHeight: 560, backgroundColor: cardBgColor, borderColor: cardBorderColor, color: 'inherit' }}
        >
          <Title order={4} mb="xs">2. Meals Logger</Title>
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
    </>

      )
      }
