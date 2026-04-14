import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// --- 初始系統分類 ---
const defaultCategories = [
  { id: 'sys-1', title: '今天', color: '#007AFF', icon: '📅', isSystem: true },
  { id: 'sys-2', title: '預定', color: '#FF9500', icon: '⏰', isSystem: true },
  { id: 'sys-3', title: '全部', color: '#1C1C1E', icon: '📥', isSystem: true },
  { id: 'sys-4', title: '已完成', color: '#34C759', icon: '✅', isSystem: true },
];

// --- 第一頁：分類首頁 (HomeScreen) ---
function HomeScreen({ navigation, todos, setTodos, categories, setCategories }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const getCount = (title) => {
    if (title === '全部') return todos.length;
    if (title === '已完成') return todos.filter(t => t.completed).length;
    if (title === '今天') return todos.filter(t => t.category === '今天' && !t.completed).length;
    if (title === '預定') return todos.filter(t => t.category === '預定' && !t.completed).length;
    return todos.filter(t => t.category === title && !t.completed).length;
  };

  const handleAddCategory = () => {
    if (newTitle.trim()) {
      const newCat = {
        id: Date.now().toString(),
        title: newTitle,
        color: '#5856D6', 
        icon: '📝',
        isSystem: false
      };
      setCategories([...categories, newCat]);
      setNewTitle('');
      setModalVisible(false);
    }
  };

  // 刪除母標題的邏輯
  const handleDeleteCategory = (category) => {
    if (category.isSystem) {
      Alert.alert("提示", "系統預設分類無法刪除。");
      return;
    }

    Alert.alert(
      "刪除分類",
      `確定要刪除「${category.title}」嗎？\n這將會移除該清單內所有的任務。`,
      [
        { text: "取消", style: "cancel" },
        { 
          text: "確定刪除", 
          style: "destructive", 
          onPress: () => {
            // 1. 移除分類
            setCategories(categories.filter(c => c.id !== category.id));
            // 2. 同步移除該分類下的所有待辦事項
            setTodos(todos.filter(t => t.category !== category.title));
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View style={[styles.mainContent, { marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }]}>
        
        <View style={styles.headerRow}>
          <Text style={styles.mainTitle}>提醒事項</Text>
          <TouchableOpacity style={styles.addCircleBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.addIcon}>＋</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={categories}
          numColumns={2}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.categoryCard}
              activeOpacity={0.7}
              onLongPress={() => handleDeleteCategory(item)} // 長按刪除
              onPress={() => navigation.navigate('Details', { category: item.title, color: item.color })}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: item.color }]}>
                   <Text style={styles.iconEmoji}>{item.icon}</Text>
                </View>
                <Text style={styles.countNumber}>{getCount(item.title)}</Text>
              </View>
              <Text style={styles.categoryLabel}>{item.title}</Text>
              {!item.isSystem && <Text style={styles.hintText}>長按可刪除</Text>}
            </TouchableOpacity>
          )}
        />
      </View>

      {/* 新增分類 Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.inputModalBox}>
            <Text style={styles.modalTitle}>新建清單</Text>
            <TextInput 
              style={styles.modalInput} 
              placeholder="輸入標題..." 
              autoFocus 
              value={newTitle}
              onChangeText={setNewTitle}
            />
            <View style={styles.modalBtnRow}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddCategory}>
                <Text style={styles.confirmBtnText}>完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// --- 第二頁：詳細清單頁面 (DetailsScreen) ---
function DetailsScreen({ route, navigation, todos, setTodos }) {
  const { category, color } = route.params;
  const [inputText, setInputText] = useState('');

  const displayTodos = useMemo(() => {
    return todos.filter(t => {
      if (category === '全部') return true;
      if (category === '已完成') return t.completed;
      return t.category === category;
    });
  }, [todos, category]);

  const handleAddTodo = () => {
    if (inputText.trim()) {
      const newTodo = { 
        id: Date.now().toString(), 
        text: inputText, 
        completed: false, 
        category: (category === '全部' || category === '已完成') ? '今天' : category,
        color: color 
      };
      setTodos([newTodo, ...todos]);
      setInputText('');
      Keyboard.dismiss(); 
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFF' }]}>
      <View style={[styles.navBar, { marginTop: Platform.OS === 'android' ? (StatusBar.currentHeight + 15) : 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: color }]}>〈 列表</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTodos(todos.filter(t => !t.completed))}>
          <Text style={styles.clearText}>清除已完成</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, paddingHorizontal: 20 }}>
        <Text style={[styles.detailTitle, { color: color }]}>{category}</Text>
        <View style={styles.inputBox}>
          <TextInput style={styles.textInput} placeholder="新增任務..." value={inputText} onChangeText={setInputText} onSubmitEditing={handleAddTodo} />
          <TouchableOpacity style={[styles.addBtn, { backgroundColor: color }]} onPress={handleAddTodo}>
            <Text style={styles.addBtnText}>新增</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={displayTodos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.todoRow, item.completed && { opacity: 0.5 }]}>
              <TouchableOpacity style={[styles.checkCircle, { borderColor: item.color || color }]} onPress={() => setTodos(todos.map(t => t.id === item.id ? { ...t, completed: !t.completed } : t))}>
                {item.completed && <View style={[styles.checkedInner, { backgroundColor: item.color || color }]} />}
              </TouchableOpacity>
              <Text style={[styles.todoLabel, item.completed && styles.todoDone]}>{item.text}</Text>
              <TouchableOpacity onPress={() => setTodos(todos.filter(t => t.id !== item.id))}>
                <Text style={styles.deleteText}>刪除</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- App 主程式 ---
const Stack = createStackNavigator();

export default function App() {
  const [todos, setTodos] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedTodos = await AsyncStorage.getItem('@v3_todos');
        const storedCats = await AsyncStorage.getItem('@v3_cats');
        if (storedTodos) setTodos(JSON.parse(storedTodos));
        if (storedCats) setCategories(JSON.parse(storedCats));
      } catch (e) { console.error(e); }
      finally { setIsLoaded(true); }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem('@v3_todos', JSON.stringify(todos));
      AsyncStorage.setItem('@v3_cats', JSON.stringify(categories));
    }
  }, [todos, categories, isLoaded]);

  if (!isLoaded) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home">
          {(props) => <HomeScreen {...props} todos={todos} setTodos={setTodos} categories={categories} setCategories={setCategories} />}
        </Stack.Screen>
        <Stack.Screen name="Details">
          {(props) => <DetailsScreen {...props} todos={todos} setTodos={setTodos} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  mainContent: { flex: 1, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 20 },
  mainTitle: { fontSize: 34, fontWeight: '800', color: '#1C1C1E' },
  addCircleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 2, shadowOpacity: 0.1 },
  addIcon: { fontSize: 24, color: '#007AFF', fontWeight: 'bold' },
  gridRow: { justifyContent: 'space-between' },
  categoryCard: { backgroundColor: '#FFF', width: '48%', borderRadius: 20, padding: 16, marginBottom: 16, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  iconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  iconEmoji: { fontSize: 22 },
  countNumber: { fontSize: 30, fontWeight: '700', color: '#1C1C1E' },
  categoryLabel: { fontSize: 17, color: '#1C1C1E', marginTop: 12, fontWeight: '600' },
  hintText: { fontSize: 11, color: '#AEAEB2', marginTop: 4 },
  navBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 60 },
  backButtonText: { fontSize: 18, fontWeight: '600' },
  clearText: { color: '#8E8E93', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  inputModalBox: { backgroundColor: '#FFF', width: '85%', borderRadius: 20, padding: 25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  modalInput: { backgroundColor: '#F2F2F7', padding: 15, borderRadius: 12, fontSize: 17 },
  modalBtnRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 25 },
  cancelBtnText: { color: '#FF3B30', fontSize: 17, fontWeight: '600' },
  confirmBtnText: { color: '#007AFF', fontSize: 17, fontWeight: '600' },
  detailTitle: { fontSize: 34, fontWeight: '800', marginBottom: 15 },
  inputBox: { flexDirection: 'row', marginBottom: 20 },
  textInput: { flex: 1, backgroundColor: '#F2F2F7', padding: 15, borderRadius: 12, fontSize: 17 },
  addBtn: { justifyContent: 'center', paddingHorizontal: 18, borderRadius: 12, marginLeft: 10 },
  addBtnText: { color: '#FFF', fontWeight: 'bold' },
  todoRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E5E5EA' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkedInner: { width: 12, height: 12, borderRadius: 6 },
  todoLabel: { fontSize: 17, flex: 1, color: '#1C1C1E' },
  todoDone: { textDecorationLine: 'line-through', color: '#AEAEB2' },
  deleteText: { color: '#FF3B30', fontWeight: '600' }
});