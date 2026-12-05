import React, { useState } from 'react';
import { Box, Card, Text, Group, Radio, Slider, Title, Badge, NumberInput } from '@mantine/core';


export default function Metrics({ cardBgColor, cardBorderColor, gender, setGender, height, setHeight, weight, setWeight, age, setAge, bmi, bmr }) {


  
    return (
    <>
    
    <Card 
          shadow="sm" p="lg" radius="md" withBorder 
          style={{ width: 360, minHeight: 560, backgroundColor: cardBgColor, borderColor: cardBorderColor, color: 'inherit' }}
        >
          <Title order={4} mb="xs">1. Your Metrics</Title>
          <Text size="xs" c="dimmed" mb="md">Drag the sliders to calculate metabolism and BMI</Text>

          <Radio.Group name="gender" label="Gender" value={gender} onChange={setGender} mb="md" required
          styles={{
            label: { color: 'inherit' }
          }}
          >
            <Group mt="xs">
              <Radio value="male" label="Male" />
              <Radio value="female" label="Female" />
            </Group>
          </Radio.Group>

          <Box mb="md">
            <Text size="sm" fw={500} mb="xs">Height: <b>{height} cm</b></Text>
            <Slider value={height} onChange={setHeight} min={120} max={220} label={(val) => `${val} cm`} />
          </Box>

          <Box mb="md">
  <Text size="sm" fw={500} mb="xs">Weight: <b>{weight} years</b></Text>
  
  <NumberInput
    // Force a number fallback so the value never turns into "" or NaN
    value={typeof weight === 'number' ? weight : 40}
    onChange={(val) => {
      // If the user completely deletes the text, default it safely to 40 
      // instead of breaking the app with an empty string
      if (val === '' || val === null || undefined) {
        setWeight(40);
      } else {
        setWeight(Number(val));
      }
    }}
    min={40}
    max={180}
    mb="xs"
    style={{
      maxWidth: 70 }} // 👈 Restricts horizontal size
  />
  
  <Slider 
    // Ensure the slider strictly gets a safe fallback number at all times
    value={typeof weight === 'number' ? weight : 40} 
    onChange={(val) => setWeight(Number(val))} 
    min={40} 
    max={180} 
    label={(val) => `${val} kg`} 
  />
</Box>

          <Box mb="xl">
            <Text size="sm" fw={500} mb="xs">Age: <b>{age} years</b></Text>
            <Slider value={age} onChange={setAge} min={15} max={90} label={(val) => `${val} yrs`} />
          </Box>

          <Box mt="auto" style={{ borderTop: `1px solid ${cardBorderColor}`, paddingTop: '14px' }}>
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={500}>BMI Status:</Text>
              <Badge color={bmi < 18.5 ? "orange" : bmi <= 24.9 ? "green" : "red"}>{bmi}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>Mifflin-St Jeor BMR:</Text>
              <Text size="md" fw={700} c="blue">{bmr} kcal</Text>
            </Group>
          </Box>
        </Card>
    </>

      )
      }
