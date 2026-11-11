import mongoose from 'mongoose';
import { HomeContentModel, IHomeContent } from '@/models/HomeContent';
import { connectToDatabase } from '@/lib/db/mongoose';
import { HomeContent } from '@/lib/contracts/home.contract';

export class HomeContentRepository {
  static async findByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<IHomeContent | null> {
    await connectToDatabase();
    return HomeContentModel.findOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    })
      .lean<IHomeContent>()
      .exec();
  }

  static async upsertByBusinessId(
    businessId: string | mongoose.Types.ObjectId,
    data: HomeContent
  ): Promise<IHomeContent> {
    await connectToDatabase();
    const bId = new mongoose.Types.ObjectId(businessId);
    const setPayload: Record<string, unknown> = {
      businessId: bId,
      hero: data.hero,
      features: data.features,
    };
    const unsetPayload: Record<string, 1> = {};

    const optionalSections = [
      'socialProof',
      'spotlight',
      'process',
      'testimonials',
      'ctaBanner',
    ] as const;

    for (const key of optionalSections) {
      if (data[key] !== undefined) {
        setPayload[key] = data[key];
      } else {
        unsetPayload[key] = 1;
      }
    }

    const updateDoc: Record<string, unknown> = { $set: setPayload };
    if (Object.keys(unsetPayload).length > 0) {
      updateDoc.$unset = unsetPayload;
    }

    const updated = await HomeContentModel.findOneAndUpdate(
      { businessId: bId },
      updateDoc,
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
      .lean<IHomeContent>()
      .exec();

    return updated as IHomeContent;
  }

  static async deleteByBusinessId(businessId: string | mongoose.Types.ObjectId): Promise<boolean> {
    await connectToDatabase();
    const result = await HomeContentModel.deleteOne({
      businessId: new mongoose.Types.ObjectId(businessId),
    });
    return (result.deletedCount ?? 0) > 0;
  }
}

