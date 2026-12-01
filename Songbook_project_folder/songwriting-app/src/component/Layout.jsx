import { AppShell, Tabs, Burger, Group, NavLink, Text, SimpleGrid, Card, Textarea, Badge, Code, Button, Stack, Skeleton, Select, Popover, Dialog, RemoveScroll } from '@mantine/core';
import { useDisclosure, useLocalStorage, useMediaQuery } from '@mantine/hooks';
import { useState, useEffect } from 'react';
import { Header } from './Header';


const STRUCTURE_TOKENS = ['intro', 'verse', 'chorus', 'bridge'];

const KEY_CHORD_DICTIONARY = {
  // ==========================================
  // MAJOR KEYS (Le Chiavi Maggiori)
  // ==========================================
  'C':   ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim'],
  'C#':  [ 'C#', 'D#m', 'E#m', 'F#', 'G#', 'A#m', 'B#dim'],
  'D':   [ 'D', 'Em', 'F#m', 'G', 'A', 'Bm', 'C#dim'],
  'Eb':  ['Eb', 'Fm', 'Gm', 'Ab', 'Bb', 'Cm', 'Ddim'],
  'E':   ['E', 'F#m', 'G#m', 'A', 'B', 'C#m', 'D#dim'],
  'F':   [ 'F', 'Gm', 'Am', 'Bb', 'C', 'Dm', 'Edim'],
  'F#':  [ 'F#', 'G#m', 'A#m', 'B', 'C#', 'D#m', 'E#dim'],
  'G':   ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim'],
  'Ab':  ['Ab', 'Bbm', 'Cm', 'Db', 'Eb', 'Fm', 'Gdim'],
  'A':   ['A', 'Bm', 'C#m', 'D', 'E', 'F#m', 'G#dim'],
  'Bb':  ['Bb', 'Cm', 'Dm', 'Eb', 'F', 'Gm', 'Adim'],
  'B':   ['B', 'C#m', 'D#m', 'E', 'F#', 'G#m', 'A#dim'],

  // ==========================================
  // MINOR KEYS (Le Chiavi Minori)
  // ==========================================
  'Am':  ['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G'],
  'A#m': [ 'A#m', 'B#dim', 'C#', 'D#m', 'E#m', 'F#', 'G#'],
  'Bm':  [ 'Bm', 'C#dim', 'D', 'Em', 'F#m', 'G', 'A'],
  'Cm':  [ 'Cm', 'Ddim', 'Eb', 'Fm', 'Gm', 'Ab', 'Bb'],
  'C#m': [ 'C#m', 'D#dim', 'E', 'F#m', 'G#m', 'A', 'B'],
  'Dm':  [ 'Dm', 'Edim', 'F', 'Gm', 'Am', 'Bb', 'C'],
  'D#m': [ 'D#m', 'E#dim', 'F#', 'G#m', 'A#m', 'B', 'C#'],
  'Em':  [ 'Em', 'F#dim', 'G', 'Am', 'Bm', 'C', 'D'],
  'Fm':  [ 'Fm', 'Gdim', 'Ab', 'Bbm', 'Cm', 'Db', 'Eb'],
  'F#m': [ 'F#m', 'G#dim', 'A', 'Bm', 'C#m', 'D', 'E'],
  'Gm':  [ 'Gm', 'Adim', 'Bb', 'Cm', 'Dm', 'Eb', 'F'],
  'G#m': [ 'G#m', 'A#dim', 'B', 'C#m', 'D#m', 'E', 'F#']
};



export default function Layout() {

  const [title, setTitle] = useLocalStorage({
    key: 'songbook-title',
    defaultValue: '',
  });

  const [songKey, setSongKey] = useLocalStorage({
    key: 'songbook-key',
    defaultValue: 'C', // Default to the most common songwriting key
  });
  
  const [showChordDeck, setShowChordDeck] = useLocalStorage({
    key: 'songbook-show-deck',
    defaultValue: false,
  });

  

  const [opened, { toggle }] = useDisclosure();
  const [isLoading, setIsLoading] = useState(true);
  const [ isSelectOpen, setIsSelectOpen] = useState(false);

  const isMobile = useMediaQuery('(max-width: 768px)');
  
  // Array state managing which frames are currently visible
  const [activePanels, setActivePanels] = useLocalStorage({
    key: 'songbook-active-panel',
    defaultValue: ['lyrics'],
    getInitialValueInEffect: false
  }); 
  
  // Simple state to hold your lyrics as you type them
  const [lyricsText, setLyricsText] = useLocalStorage({
    key: 'songbook-lyrics',
    defaultValue: '',
  });

  // Chords variable initialized as an Array of objects
  const [chords, setChords] = useLocalStorage({
    key: 'songbook-chords',
    defaultValue: [
      { id: 'verse-1', label: 'Verse 1', value: '' },
      { id: 'chorus-1', label: 'Chorus', value: '' }
    ],
  });

  // Update text for a specific section
  const handleSectionChordChange = (id, text) => {
    setChords(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.map(section => 
        section.id === id ? { ...section, value: text } : section
      );
    });
  };

  const cleanLyrics = () => {
    if (window.confirm("Are you sure you want to delete all Lyrics?")) {
      setLyricsText('');
    }
    
  };


  // Dynamically add a brand new section block safely using functional updates
  const addNewChordSection = (labelType) => {
    setChords(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const count = safePrev.filter(s => s.label.toLowerCase().includes(labelType.toLowerCase())).length + 1;
      const newSection = {
        id: `${labelType.toLowerCase()}-${Date.now()}`,
        label: `${labelType} ${count}`,
        value: ''
      };
      return [...safePrev, newSection];
    });
  };

  // Delete a section block
  const removeChordSection = (id) => {
    setChords(prev => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.filter(section => section.id !== id);
    });
  };

  // Resets the chord builder to an empty state
const clearAllChordSections = () => {
  if (window.confirm("Are you sure you want to delete all chord sections?")) {
    setChords([]);
  }
};

  // Toggle state for the right songwriter tool drawer
  const [rightOpened, { toggle: toggleRight }] = useDisclosure();

  // Universal toggle function for our side menu links
  const togglePanel = (panelName) => {
    if (activePanels.includes(panelName)) {
      setActivePanels(activePanels.filter(id => id !== panelName));
    } else {
      setActivePanels([...activePanels, panelName]);
    }
  };

  useEffect(() => {
    // 1. Start a timer when the page loads
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000); // 1000 milliseconds = 1 second delay
  
    // 2. Clean up the timer if the user leaves the page early
    return () => clearTimeout(timer);
  }, []); // 👈 Keeps your magic empty array so it still runs ONLY ONCE on load

  const openSongFromJson = () => {
    // 1. Create a hidden file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
  
    // 2. Listen for when you select a file
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
  
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          // 3. Parse the file contents back into a JavaScript object
          const parsedData = JSON.parse(event.target.result);
          
          // 4. Update your application states safely
          if (parsedData.title !== undefined) setTitle(parsedData.title);
          if (parsedData.lyrics !== undefined) setLyricsText(parsedData.savedAt + parsedData.lyrics);
          
          if (parsedData.chords !== undefined) {
            // Check for backward compatibility: if old file is a string, wrap it in our object format array
            if (typeof parsedData.chords === 'string') {
              setChords([
                { id: 'imported-legacy', label: 'Chords', value: parsedData.chords }
              ]);
            } else {
              setChords(parsedData.chords);
            }
          }
          
          alert(`Successfully loaded: ${file.name}`);
        } catch (error) {
          alert('Error parsing the file. Please make sure it is a valid song JSON.');
        }
      };
      reader.readAsText(file);
    };

    // 3. Open the browser file selection window
    fileInput.click();
  };

  const saveSongAsJson = () => {
    const songData = {
      title: title,
      lyrics: lyricsText,
      chords: chords,
      savedAt: new Date().toISOString()
    };
  
    const jsonString = JSON.stringify(songData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Clean up lyrics string to generate a readable filename
    const cleanTitle = title + new Date().toISOString()
      .trim()
      .split(/\s+/)
      .slice(0, 3)
      .join('-')
      .replace(/[^a-zA-Z0-9-]/g, '')
      .toLowerCase();
  
    const filename = cleanTitle ? `${cleanTitle}.json` : 'untitled-song.json';
  
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  

  return (
    <AppShell
      header={{ height: 100 }}
      navbar={{ width: 150, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      aside={{
        width: 200,
        breakpoint: 'md',
        collapsed: { desktop: !rightOpened, mobile: true },
      }}
      padding="md"
    >
      {/* 1. TOP HEADER BAR */}
      <Header 
      opened={opened} 
      toggle={toggle}
      title={title}
      setTitle={setTitle}
      songKey={songKey}
      setSongKey={setSongKey}
      isLoading={isLoading}
      keyOptions={Object.keys(KEY_CHORD_DICTIONARY)} 
      />
     
      {/* 2. SIDE MENU BAR BAR */}
      <AppShell.Navbar p="md">
        {isMobile ? (
         <Stack gap="xs">
         <Group justify="space-between" align="center">
           
           <Badge size="xs" color="orange" variant="light">WIP</Badge>
         </Group>

         <Text fw={800} size="lg" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }} style={{ whiteSpace: 'nowrap' }}>
                  🎵 SONGBOOK Studio
                </Text>
         <Button size="xs" color="blue" onClick={saveSongAsJson}>
           💾 Save Song
         </Button>
         <Button size="xs" color="teal" onClick={openSongFromJson}>
           📂 Open Song
         </Button>
       </Stack>
        ) : (
          <>
            <Text size="l" fw={700} c="dimmed" mb="sm" lts="1px">Workspace</Text>
            <NavLink 
              label="📝 Lyrics Pad" 
              description="Your main writing canvas"
              active={activePanels.includes('lyrics')} 
              onClick={() => togglePanel('lyrics')} 
            />
            <NavLink 
              label="🎸 Guitar Chords & Tabs" 
              description="Quick chord chart reference"
              active={activePanels.includes('tabs')} 
              onClick={() => togglePanel('tabs')} 
            />
            <NavLink 
              label="📚 Rhyming Dictionary" 
              description="Find matching line endings"
              active={activePanels.includes('rhymes')} 
              onClick={() => togglePanel('rhymes')} 
            />
            <NavLink 
              label="📚 Video" 
              description="Find mags"
              active={activePanels.includes('atomic')} 
              onClick={() => togglePanel('atomic')} 
            />
            <NavLink 
              label="Playlist/save" 
              description="Playlist"
              onClick={toggleRight}
            />
          </>
        )}
      </AppShell.Navbar>

      {/* 3. RIGHT SIDEBAR (The Aside Drawer) */}
      <AppShell.Aside p="md">
        
        <Text fw={700} size="sm" mb="md" c="violet">Save Open new Song panel </Text>
        <Badge size="xs" color="orange" variant="light">WIP</Badge>
        <Button size="xs" color="blue" fullWidth mb="xs" onClick={saveSongAsJson}>💾 Save Current Song</Button>
        <Button size="xs" color="teal" fullWidth onClick={openSongFromJson}>📂 Open Existing Song</Button>
      </AppShell.Aside>

      {/* 4. DYNAMIC MAIN WINDOW FRAME */}
      <AppShell.Main>
        {isMobile ? (
          <Tabs defaultValue="lyrics">
            <Tabs.List grow mb="md">
              <Tabs.Tab value="lyrics">📝 Lyrics</Tabs.Tab>
              <Tabs.Tab value="tabs">🎸 Chords</Tabs.Tab>
              <Tabs.Tab value="rhymes">📚 Rhyme</Tabs.Tab>
              <Tabs.Tab value="atomic">📚 Video</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="lyrics" pt="xs">
              <Card withBorder shadow="sm" radius="md" p="md">
                <Group justify="space-between" mb="xs">
                  <Text fw={700} size="lg">Lyrics Workspace</Text>
                  <Badge color="gray" variant="outline">{lyricsText.split(/\s+/).filter(Boolean).length} words</Badge>
                </Group>
               
                <Textarea
                  placeholder="Start writing your masterpiece lyrics here..."
                  minRows={12}
                  autosize
                  value={lyricsText}
                  onChange={(event) => setLyricsText(event.currentTarget.value)}
                  styles={{ input: { fontFamily: 'inherit', fontSize: '16px', lineHeight: '1.6' } }}
                />
               
              </Card>
            </Tabs.Panel>

            <Tabs.Panel value="tabs" pt="xs">
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="sm">🎸 Basic Song Progressions</Text>
                <Text size="sm" c="dimmed" mb="md">Common songwriter structural shapes:</Text>
                <Group mb="xs">
                  <Badge color="teal">Verse</Badge>
                  <Text size="sm" fw={500} style={{ flex: 1 }}>
                    <Textarea
                      placeholder="G - C - Em - D"
                      minRows={1}
                      autosize
                      value={chords}
                      onChange={(event) => setChords(event.currentTarget.value)}
                      styles={{ input: { fontFamily: 'inherit', fontSize: '16px', lineHeight: '1.6' } }}
                    />
                  </Text>
                </Group>
                <Group mb="lg"><Badge color="indigo">Chorus</Badge> <Text size="sm" fw={500}>C - D - G - Em</Text></Group>
                <Code block ff="monospace" style={{ fontSize: '13px' }}>
                  E|---3---0---0---2---|{'\n'}
                  B|---3---1---0---3---|{'\n'}
                  G|---0---0---0---2---|{'\n'}
                  D|---0---2---2---0---|
                </Code>
              </Card>
            </Tabs.Panel>

            <Tabs.Panel value="rhymes" pt="xs">
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="xs">📚 Quick Rhyme Kit</Text>
                <Text size="sm" c="dimmed" mb="md">Keep these matching sounds handy for inspiration:</Text>
                <Text size="sm" fw={600} c="blue" mb="3px">Ending in "-ight" (Light, Night, Flight)</Text>
                <Text size="xs" c="dimmed" mb="sm">"We walked into the neon light / chasing shadows through the night..."</Text>
                <Text size="sm" fw={600} c="purple" mb="3px">Ending in "-ear" (Fear, Clear, Near)</Text>
                <Text size="xs" c="dimmed">"Suddenly the path was clear / casting out our deepest fear..."</Text>
              </Card>
            </Tabs.Panel>
            
            <Tabs.Panel value="atomic" pt="xs">
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="xs">📚 atomicamente </Text>
                <Text size="sm" c="dimmed" mb="md">Keep these .......:</Text>
              </Card>
            </Tabs.Panel>
          </Tabs>
        ) : (
          <Skeleton visible={isLoading} height={650}>
          <SimpleGrid cols={{ base: 1, md: activePanels.length > 1 ? 2 : 1 }} spacing="lg">
          {activePanels.includes('lyrics') && (
  <Card withBorder shadow="sm" radius="md" p="md">
    
    {/* LYRICS PANEL HEADER CONTROL BAR */}
    <Group justify="space-between" align="center" mb="md">
      <Group gap="xs">
        <Text fw={700} size="lg">Lyrics Workspace</Text>
        <Badge color="gray" variant="outline">
          {lyricsText.split(/\s+/).filter(Boolean).length} words
        </Badge>
      </Group>
      
      <Dialog 
        opened={showChordDeck && !isLoading}
        withCloseButton 
        onClose={() => setShowChordDeck(false)}
        size="lg"
        radius="md"
        shadow="md"
        // Fixes it to a specific spot on the screen regardless of scrolling
        position={{ bottom: 20, right: 20 }}
       
        >
        <Text size="sm" mb="xs" fw={500}>STRUCTURE LAYOUT:</Text>
        

        {/* ROW 1: FIXED STRUCTURAL LAYOUT BLOCKS */}
        <Text size="10px" c="dimmed" mb="md" style={{ marginTop: '-4px' }}>
        (Drag blocks directly down into your text)
        </Text>

        <Group gap="xs" mb="xs">
        {STRUCTURE_TOKENS.map((token) => (
        <Badge
        key={token}
        color="blue" // Distinct color for structure blocks
        variant="light"
        size="md"
        draggable
        onDragStart={(e) => { e.dataTransfer.setData("text/plain", `[${token.toUpperCase()}]\n`);
                      }}
                      style={{ cursor: 'grab', userSelect: 'none' }}
                      >
                      {token}
                    </Badge>
                    ))}
          </Group>
          <Text size="xs" fw={700} c="dimmed" lts="0.5px" mb="md" style={{ marginTop: '20px' }}>
            CHORDS IN THE KEY OF {songKey}:
            </Text>
            
              <Group gap="xs">
                {(KEY_CHORD_DICTIONARY[songKey] || ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']).map((chord) => (
                  <Badge
                    key={chord}
                    color="violet"
                    variant="filled"
                    size="lg"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", `[${chord}]`);
                    }}
                    style={{ cursor: 'grab', padding: '12px 14px', fontSize: '10px', userSelect: 'none' }}
                  >
                     {chord}
                  </Badge>
                ))}
              </Group>
              {/* Drag your items from here directly into your text panel */}
            </Dialog>
            <Button variant="light" color="grape" size="xs" onClick={() => cleanLyrics()}>
                    clear lyrics
                  </Button>

          
               
      {/* Workspace Control Cluster */}
      <Group gap="sm">
        {/* Mantine Select Menu for changing scales instantly */}
        <RemoveScroll enabled={isSelectOpen}>
          
        <Select
          size="xs"
          placeholder="Pick Key"
          data={Object.keys(KEY_CHORD_DICTIONARY)}
          value={songKey}
          onChange={(val) => setSongKey(val || 'C')}
          style={{ width: '90px' }}
          comboboxProps={{ zIndex: 2000 }}
          onDropdownOpen={() => setIsSelectOpen(true)}
          onDropdownClose={() => setIsSelectOpen(false)}

        />
        
        </RemoveScroll>

        {/* NEW: IMPLEMENTED MANTINE POPOVER WINDOW FOR THE CHORD DECK */}
        <Popover 
        opened={showChordDeck && !isLoading} 
        onChange={setShowChordDeck} 
        position="bottom-end" 
        withArrow 
        shadow="md"
        offset={10}
        closeOnClickOutside={false}
        // Disable floating-ui tracking on scroll and resize
        floatingStrategy="fixed"
        middlewares={{ shift: false, flip: false }}
      >
          <Popover.Target>
            {/* Toggle button to open/close the floating workbench */}
            <Button 
              size="xs" 
              variant={showChordDeck ? "filled" : "light"} 
              color="indigo" 
              onClick={() => setShowChordDeck(!showChordDeck)}
            >
              {showChordDeck ? "✕ Hide" : "🎸 Chords"}
            </Button>
          </Popover.Target>

          <Popover.Dropdown p="xs" style={{ width: '320px', zIndex: 1000, position: 'fixed'}}>
            <Stack gap="xs">
              
                <Text size="10px" fw={700} c="dimmed" lts="0.5px">STRUCTURE LAYOUT:</Text>
                   {/* ROW 1: FIXED STRUCTURAL LAYOUT BLOCKS */}
                   <Text size="10px" c="dimmed" style={{ marginTop: '-4px' }}>
                (Drag blocks directly down into your text)
              </Text>
                <Group gap="xs" mb="xs">
                  {STRUCTURE_TOKENS.map((token) => (
                    <Badge
                      key={token}
                      color="blue" // Distinct color for structure blocks
                      variant="light"
                      size="md"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", `[${token.toUpperCase()}]\n`);
                      }}
                      style={{ cursor: 'grab', userSelect: 'none' }}
                    >
                      {token}
                    </Badge>
                  ))}
                </Group>
              <Text size="xs" fw={700} c="dimmed" lts="0.5px">
                CHORDS IN THE KEY OF {songKey}:
              </Text>
            
              <Group gap="xs">
                {(KEY_CHORD_DICTIONARY[songKey] || ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']).map((chord) => (
                  <Badge
                    key={chord}
                    color="violet"
                    variant="filled"
                    size="lg"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", `[${chord}]`);
                    }}
                    style={{ cursor: 'grab', padding: '12px 14px', fontSize: '10px', userSelect: 'none' }}
                  >
                     {chord}
                  </Badge>
                ))}
              </Group>
            </Stack>
          </Popover.Dropdown>
        </Popover>
      </Group>
    </Group>

    {/* LYRICS WRITING CANVAS TARGET */}
    <Textarea
      placeholder="Start writing lyrics here. Open the chord panel above to drag and drop chord tags straight into your composition text rows..."
      minRows={14}
      autosize
      value={lyricsText}
      onChange={(event) => setLyricsText(event.currentTarget.value)}
      styles={{ input: { fontFamily: 'inherit', fontSize: '16px', lineHeight: '1.8' } }}
    />
  </Card>
)}


              {activePanels.includes('tabs') && (
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="xs">🎸 Song Structural Progressions</Text>
                <Text size="sm" c="dimmed" mb="md">Manage individual chord frameworks for your song:</Text>
                
                <Stack gap="sm" mb="lg">
                  {/* If no sections exist, show an intuitive placeholder prompt */}
                    {chords.length === 0 && (
                      <Text size="sm" c="dimmed" ta="center" py="xl" style={{ border: '1px dashed #ccc', borderRadius: '8px' }}>
                        No dynamic modules generated yet. Click a layout button below to start tracking your structural arrangement!
                      </Text>
                    )}
                    {Array.isArray(chords) && chords.map((section) => (
                    <Group key={section.id} align="flex-start" wrap="nowrap">
                      <Badge 
                        color={section.label.toLowerCase().includes('chorus') ? 'indigo' : 'teal'} 
                        size="md" 
                        style={{ width: '90px', height: '36px', textAlign: 'center', flexShrink: 0 }}
                      >
                        {section.label}
                      </Badge>
                      
                      <div style={{ flex: 1 }}>
                        <Textarea
                          placeholder="e.g., G - C - Em - D"
                          minRows={1}
                          autosize
                          value={section.value}
                          onChange={(event) => handleSectionChordChange(section.id, event.currentTarget.value)}
                          styles={{ input: { fontFamily: 'monospace', fontSize: '15px', lineHeight: '1.5' } }}
                        />
                      </div>

                      <Button 
                        variant="subtle" 
                        color="red" 
                        size="xs" 
                        onClick={() => removeChordSection(section.id)}
                        disabled={chords.length <= 1}
                      >
                        ✕
                      </Button>
                    </Group>
                  ))}
                </Stack>

                {/* Dynamic Actions Container */}
                <Group gap="xs" mb="xl">
                  <Button variant="light" color="teal" size="xs" onClick={() => addNewChordSection('Verse')}>
                    + Add Verse
                  </Button>
                  <Button variant="light" color="indigo" size="xs" onClick={() => addNewChordSection('Chorus')}>
                    + Add Chorus
                  </Button>
                  <Button variant="light" color="grape" size="xs" onClick={() => addNewChordSection('Bridge')}>
                    + Add Bridge
                  </Button>
                  <Button 
                    variant="subtle" 
                    color="red" 
                    size="xs" 
                    onClick={clearAllChordSections}
                    disabled={chords.length === 0}
                  >
                    🗑️ Clear All
                  </Button>
                </Group>
                

                <Text size="sm" fw={600} mb="xs" c="dimmed">Tablature Sandbox Reference:</Text>
                <Code block ff="monospace" style={{ fontSize: '13px' }}>
                  E|---3---0---0---2---|{'\n'}
                  B|---3---1---0---3---|{'\n'}
                  G|---0---0---0---2---|{'\n'}
                  D|---0---2---2---0---|
                </Code>
              </Card>
            )}

            {activePanels.includes('rhymes') && (
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="xs">📚 Quick Rhyme Kit</Text>
                <Text size="sm" c="dimmed" mb="md">Keep these matching sounds handy for inspiration:</Text>
                <Text size="sm" fw={600} c="blue" mb="3px">Ending in "-ight" (Light, Night, Flight)</Text>
                <Text size="xs" c="dimmed" mb="sm">"We walked into the neon light / chasing shadows through the night..."</Text>
                <Text size="sm" fw={600} c="purple" mb="3px">Ending in "-ear" (Fear, Clear, Near)</Text>
                <Text size="xs" c="dimmed">"Suddenly the path was clear / casting out our deepest fear..."</Text>
              </Card>
            )}

            {activePanels.includes('atomic') && (
              <Card withBorder shadow="sm" radius="md" p="md">
                <Text fw={700} size="lg" mb="xs">📚 atomicamente </Text>
                <Text size="sm" c="dimmed" mb="md">Keep these .......:</Text>
              </Card>
            )}
          </SimpleGrid>
          </Skeleton>
        )}
      </AppShell.Main>
    </AppShell>
  );
}
