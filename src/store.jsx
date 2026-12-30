import { combineReducers, createStore } from 'redux';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // localStorage
import loginReducer from './reducers/loginReducer';

const rootReducer = combineReducers({ user: loginReducer });
const store = createStore(persistReducer({ key: 'root', storage, whitelist: ['user'] }, rootReducer));
const persistor = persistStore(store);

export { store, persistor };
