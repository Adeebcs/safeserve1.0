import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('[TestTransaction] Testing MongoDB transaction support');
    
    await dbConnect();
    
    // Check if we're connected to a replica set (required for transactions)
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }
    const adminDb = db.admin();
    
    try {
      const serverStatus = await adminDb.serverStatus();
      console.log('[TestTransaction] Server status:', {
        replicaSet: serverStatus.repl?.setName || 'none',
        isReplicaSet: !!serverStatus.repl?.setName
      });
      
      // Try to start a session
      const session = await mongoose.startSession();
      console.log('[TestTransaction] Session created successfully');
      
      // Try to start a transaction
      session.startTransaction();
      console.log('[TestTransaction] Transaction started successfully');
      
      // Try to commit the transaction
      await session.commitTransaction();
      console.log('[TestTransaction] Transaction committed successfully');
      
      session.endSession();
      console.log('[TestTransaction] Session ended successfully');
      
      return NextResponse.json({
        success: true,
        message: 'MongoDB transactions are working',
        isReplicaSet: !!serverStatus.repl?.setName,
        replicaSetName: serverStatus.repl?.setName || 'none'
      });
    } catch (transactionError) {
      console.error('[TestTransaction] Transaction test failed:', transactionError);
      return NextResponse.json({
        success: false,
        message: 'MongoDB transactions are not working',
        error: transactionError instanceof Error ? transactionError.message : 'Unknown error',
        isReplicaSet: false
      });
    }
  } catch (error) {
    console.error('Error in test transaction:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Test failed' },
      { status: 500 }
    );
  }
} 