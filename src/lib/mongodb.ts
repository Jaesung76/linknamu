import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI 환경변수가 설정되지 않았습니다. .env.local을 확인하세요.");
}

// 개발 모드의 핫 리로드 때마다 새 연결이 생기지 않도록 전역에 보관합니다.
const globalForMongo = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const clientPromise =
  globalForMongo._mongoClientPromise ?? new MongoClient(uri).connect();

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClientPromise = clientPromise;
}

/** 링크별 클릭 수 문서: { _id: 링크 id, count: 숫자 } */
type ClickDoc = { _id: string; count: number };

export async function getClicksCollection() {
  const client = await clientPromise;
  // DB 이름은 URI 경로(/linknamu)에서 가져옵니다.
  return client.db().collection<ClickDoc>("clicks");
}
